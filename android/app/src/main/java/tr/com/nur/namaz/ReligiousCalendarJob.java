package tr.com.nur.namaz;

import android.app.job.*;
import android.content.*;
import android.text.Html;
import android.util.Log;
import org.json.*;
import java.util.*;
import java.util.regex.*;
import java.io.*;
import java.net.*;
import java.text.*;

public final class ReligiousCalendarJob extends JobService {
    private static final int ID=412905;
    private static final String ROOT="https://vakithesaplama.diyanet.gov.tr/";
    private static final String[] MONTHS="OCAK ŞUBAT MART NİSAN MAYIS HAZİRAN TEMMUZ AĞUSTOS EYLÜL EKİM KASIM ARALIK".split(" ");
    private static final Locale TR=new Locale("tr","TR");
    private static final Pattern LINK=Pattern.compile("(?is)<a\\b[^>]*?href\\s*=\\s*['\"]([^'\"]+)['\"][^>]*>(.*?)</a>");
    private static final Pattern ROW=Pattern.compile("(?is)<tr\\b[^>]*>(.*?)</tr\\s*>");
    private static final Pattern CELL=Pattern.compile("(?is)<t[dh]\\b[^>]*>(.*?)</t[dh]\\s*>");
    private volatile Thread worker;
    static SharedPreferences store(Context c){return c.getSharedPreferences("salatCalendar",MODE_PRIVATE);}
    static void schedule(Context c){
        JobScheduler jobs=c.getSystemService(JobScheduler.class);
        if(jobs.getPendingJob(ID)==null)
            jobs.schedule(new JobInfo.Builder(ID,new ComponentName(c,ReligiousCalendarJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true)
                .setBackoffCriteria(6*3600000L,JobInfo.BACKOFF_POLICY_EXPONENTIAL).setPeriodic(7L*86400000).build());
    }
    static String clean(String s){
        return Html.fromHtml(s,Html.FROM_HTML_MODE_LEGACY).toString().replace('\u00a0',' ').replaceAll("\\s+"," ").trim().toUpperCase(TR);
    }
    static Map<Integer,String> links(String html)throws Exception{
        Map<Integer,String> result=new TreeMap<>();
        Matcher m=LINK.matcher(html);
        while(m.find()){
            String label=clean(m.group(2)).replace('İ','I');
            if(!label.matches("20\\d\\d (YILI )?DINI GÜNLER( LISTESI)?"))continue;
            String link=new URL(new URL(ROOT),m.group(1).trim()).toString();
            if(link.startsWith(ROOT)&&link.substring(ROOT.length()).matches("(icerik\\.php\\?icerik=|dinigunler\\.php\\?yil=)\\d+"))
                result.put(Integer.parseInt(label.substring(0,4)),link);
        }
        return result;
    }
    static int kind(String s){
        if(s.startsWith("RAMAZAN BAŞ"))return 0;
        if(s.startsWith("KADİR"))return 1;
        if(s.startsWith("RAMAZAN BAY"))return s.contains("AREFE")?2:3;
        if(s.startsWith("KURBAN BAY"))return s.contains("AREFE")?4:5;
        if(s.startsWith("HİCR"))return 6;
        if(s.startsWith("AŞUR"))return 7;
        if(s.startsWith("MEVL"))return 8;
        if(s.startsWith("ÜÇ AY"))return 9;
        if(s.startsWith("REGA"))return 10;
        if(s.startsWith("MİRA"))return 11;
        if(s.startsWith("BERAT"))return 12;
        return -1;
    }
    static JSONArray parse(int year,String html)throws Exception{
        Matcher rows=ROW.matcher(html);
        JSONArray out=new JSONArray();
        Set<String> seen=new HashSet<>();
        Set<Integer> kinds=new HashSet<>();
        SimpleDateFormat fmt=new SimpleDateFormat("yyyy-MM-dd",Locale.US);
        fmt.setLenient(false);
        while(rows.find()){
            Matcher cells=CELL.matcher(rows.group(1));
            List<String> a=new ArrayList<>();
            while(cells.find())a.add(clean(cells.group(1)));
            if(a.size()<7)continue;
            int k=kind(a.get(6));if(k<0)continue;
            String monthYear=a.get(4).replaceAll("\\s","").replace('–','-');
            if(!monthYear.endsWith("-"+year))throw new IOException("Year mismatch");
            int month=Arrays.asList(MONTHS).indexOf(monthYear.split("[/-]")[0])+1;
            int day=Integer.parseInt(a.get(3).split("/")[0].trim());
            int h=Integer.parseInt(a.get(0).split("/")[0].trim()),y=Integer.parseInt(a.get(2));
            String date=String.format(Locale.US,"%04d-%02d-%02d",year,month,day);
            if(!fmt.format(fmt.parse(date)).equals(date)||h<1||h>30||y<year-590||y>year-560||!seen.add(date+":"+k))throw new IOException("Invalid date");
            kinds.add(k);
            out.put(new JSONArray().put(date).put(k).put(h).put(y));
        }
        if(out.length()<16||out.length()>40||kinds.size()<12)throw new IOException("Incomplete calendar");
        return out;
    }
    private static String fetch(String url)throws Exception{
        HttpURLConnection conn=(HttpURLConnection)new URL(url).openConnection();
        conn.setConnectTimeout(10000);conn.setReadTimeout(12000);conn.setInstanceFollowRedirects(false);
        try{
            if(conn.getResponseCode()!=200)throw new IOException("HTTP "+conn.getResponseCode());
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                byte[] buf=new byte[8192];int n;
                while((n=in.read(buf))!=-1){
                    if(bytes.size()+n>1500000||Thread.currentThread().isInterrupted())throw new IOException();
                    bytes.write(buf,0,n);
                }
                return bytes.toString("UTF-8");
            }
        }finally{conn.disconnect();}
    }
    static void save(Context c,int year,JSONArray dates)throws JSONException{
        SharedPreferences prefs=store(c);
        SharedPreferences.Editor edit=prefs.edit();
        for(String key:prefs.getAll().keySet())if(key.startsWith(year+"-"))edit.remove(key);
        for(int i=0;i<dates.length();i++){
            JSONArray row=dates.getJSONArray(i);
            int k=row.getInt(1);
            String icon=k==3?"Ramazan":k==5?"Kurban":k==1||k==8||k>=10?"Kandil":null;
            if(icon!=null)edit.putString(row.getString(0),icon);
        }
        edit.putString("year"+year,dates.toString()).putLong("updated"+year,System.currentTimeMillis()).apply();
    }
    @Override public boolean onStartJob(JobParameters params){
        worker=new Thread(()->{
            boolean retry=false;
            try{
                Map<Integer,String> list=links(fetch(ROOT));
                if(list.isEmpty())throw new IOException("No calendar links");
                int count=0;
                for(Map.Entry<Integer,String> e:list.entrySet()){
                    int year=e.getKey();
                    if(year<=2035||year<Calendar.getInstance(Locale.US).get(Calendar.YEAR)&&store(this).contains("year"+year)||System.currentTimeMillis()-store(this).getLong("updated"+year,0)<28L*86400000)continue;
                    if(Thread.currentThread().isInterrupted())return;
                    try{save(this,year,parse(year,fetch(e.getValue())));}
                    catch(Exception error){Log.w("SalatCalendar","Skipped "+year,error);retry=true;continue;}
                    if(++count==4)break;
                }
                if(count>0)new android.os.Handler(getMainLooper()).post(()->SeasonalIcon.refresh(this));
            }catch(Exception ex){Log.w("SalatCalendar","Keeping offline calendar",ex);retry=true;}
            if(!Thread.currentThread().isInterrupted())jobFinished(params,retry);
        },"SalatCalendar");
        worker.start();return true;
    }
    @Override public boolean onStopJob(JobParameters p){if(worker!=null)worker.interrupt();return true;}
}
