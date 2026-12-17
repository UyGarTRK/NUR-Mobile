package tr.com.nur.namaz;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.text.Html;
import android.util.Xml;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParser;
import java.io.*;
import java.net.*;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.regex.*;

public final class SermonJob extends JobService {
    static final int JOB=412906, NOTICE=310000401;
    static final Locale TR=new Locale("tr","TR");
    static final Pattern DATE=Pattern.compile("(\\d{1,2} \\p{L}+ \\d{4})");
    private volatile Thread worker;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("salatSermons",MODE_PRIVATE);}
    static synchronized void configure(Context c,boolean enabled,String channel,String seen){
        SharedPreferences p=prefs(c);
        JobScheduler jobs=c.getSystemService(JobScheduler.class);
        SharedPreferences.Editor edit=p.edit().putBoolean("enabled",enabled).putString("channel",channel);
        if(seen.matches("\\d{4}-\\d\\d-\\d\\d")&&seen.compareTo(p.getString("seen",""))>0)edit.putString("seen",seen);
        edit.apply();
        if(!enabled){jobs.cancel(JOB);return;}
        if(jobs.getPendingJob(JOB)==null)jobs.schedule(new JobInfo.Builder(JOB,new ComponentName(c,SermonJob.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setPeriodic(3600000L).build());
    }
    static String friday(){
        Calendar day=Calendar.getInstance();
        day.add(Calendar.DATE,-((day.get(Calendar.DAY_OF_WEEK)-Calendar.FRIDAY+7)%7));
        return new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(day.getTime());
    }
    static String find(InputStream input,String date)throws Exception{
        XmlPullParser xml=Xml.newPullParser();
        xml.setFeature(XmlPullParser.FEATURE_PROCESS_DOCDECL,false);
        xml.setInput(input,"UTF-8");
        boolean item=false;String title="",summary="";
        for(int e=xml.next();e!=XmlPullParser.END_DOCUMENT;e=xml.next()){
            if(e==XmlPullParser.START_TAG){
                if("item".equals(xml.getName())){item=true;title=summary="";}
                else if(item&&"title".equals(xml.getName()))title=xml.nextText();
                else if(item&&"description".equals(xml.getName()))summary=xml.nextText();
            }else if(e==XmlPullParser.END_TAG&&"item".equals(xml.getName())){
                item=false;
                Matcher m=DATE.matcher(title);
                if(!m.find()||!title.toLowerCase(TR).contains("cuma hutbesi"))continue;
                Date day=new SimpleDateFormat("d MMMM yyyy",TR).parse(m.group());
                if(date.equals(new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(day)))
                    return Html.fromHtml(summary,Html.FROM_HTML_MODE_LEGACY).toString().replaceAll("\\s+"," ").trim();
            }
        }
        return null;
    }
    static synchronized boolean publish(Context c,String date,String summary)throws Exception{
        SharedPreferences p=prefs(c);
        if(date.compareTo(p.getString("seen",""))<=0)return true;
        if(!p.getBoolean("enabled",false)||!date.equals(friday())||!NotificationManagerCompat.from(c).areNotificationsEnabled())return false;
        String channel=p.getString("channel","");
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        if(Build.VERSION.SDK_INT>=26&&nm.getNotificationChannel(channel)==null)return false;
        JSONObject route=new JSONObject().put("page","sermon").put("kind","sermon").put("id",date);
        JSONObject extra=new JSONObject().put("salatContent",1).put("route",route);
        // Use the same tap contract as the pinned Capacitor LocalNotifications plugin.
        Intent intent=new Intent(c,MainActivity.class).setAction(Intent.ACTION_MAIN)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra("LocalNotificationId",NOTICE).putExtra("LocalNotificationUserAction","tap")
            .putExtra("LocalNotficationObject",new JSONObject().put("id",NOTICE).put("extra",extra).toString());
        String body=summary.isEmpty()?"Haftanın cuma hutbesi yayımlandı.":summary;
        if(body.length()>155)body=body.substring(0,154)+"…";
        NotificationCompat.Builder b=new NotificationCompat.Builder(c,channel)
            .setSmallIcon(R.drawable.ic_stat_nur).setLargeIcon(BitmapFactory.decodeResource(c.getResources(),R.drawable.salat_notification_logo))
            .setColor(0xff104638).setContentTitle("Salât • Cuma hutbesi").setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body)).setAutoCancel(true)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setContentIntent(PendingIntent.getActivity(c,NOTICE,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
        if(Build.VERSION.SDK_INT<26)b.setDefaults(Notification.DEFAULT_ALL);
        nm.notify(NOTICE,b.build());
        p.edit().putString("seen",date).apply();
        return true;
    }
    @Override public boolean onStartJob(JobParameters params){
        String date=friday();
        if(!prefs(this).getBoolean("enabled",false)||date.compareTo(prefs(this).getString("seen",""))<=0)return false;
        worker=new Thread(()->{
            try{
                HttpURLConnection conn=(HttpURLConnection)new URL("https://www.diyanethaber.com.tr/rss/hutbeler").openConnection();
                conn.setConnectTimeout(10000);conn.setReadTimeout(12000);conn.setInstanceFollowRedirects(false);
                try(InputStream in=conn.getInputStream()){
                    String summary=find(in,date);
                    if(summary!=null&&worker==Thread.currentThread())publish(this,date,summary);
                }finally{conn.disconnect();}
            }catch(Exception ex){android.util.Log.w("SalatSermon","Hutbe kontrolü tamamlanamadı",ex);}
            finally{if(worker==Thread.currentThread())jobFinished(params,false);}
        });
        worker.start();return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        Thread t=worker;worker=null;if(t!=null)t.interrupt();return false;
    }
}
