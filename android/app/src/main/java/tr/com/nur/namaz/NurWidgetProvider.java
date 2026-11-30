package tr.com.nur.namaz;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.*;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;
import org.json.*;
import java.util.*;

/** Launcher widgets have their own data and alarm; no notification permission dependency. */
public class NurWidgetProvider extends AppWidgetProvider {
    static final String PREF="nur_home_widgets_v1",REFRESH="tr.com.nur.namaz.WIDGET_REFRESH",ADD="tr.com.nur.namaz.WIDGET_ADD";
    static final Class<?>[] TYPES={NurNextWidget.class,NurTimesWidget.class,NurVerseWidget.class,NurDhikrWidget.class,NurReadingWidget.class};
    static final int[] LAYOUTS={R.layout.nur_widget_next,R.layout.nur_widget_times,R.layout.nur_widget_verse,R.layout.nur_widget_dhikr,R.layout.nur_widget_reading};
    static SharedPreferences prefs(Context c){return c.getSharedPreferences(PREF,Context.MODE_PRIVATE);}
    static JSONObject object(String raw){try{return new JSONObject(raw);}catch(Exception e){return new JSONObject();}}
    static JSONArray array(String raw){try{return new JSONArray(raw);}catch(Exception e){return new JSONArray();}}
    static JSONObject data(Context c){return object(prefs(c).getString("data","{}"));}
    static String owner(JSONObject d){return d.optString("owner","guest");}
    static JSONObject selection(JSONObject d){return d.optJSONObject("selection");}
    static synchronized void sync(Context c,JSONObject incoming)throws JSONException{
        JSONObject old=data(c);JSONObject sel=selection(incoming);
        if(sel==null){sel=owner(old).equals(owner(incoming))?selection(old):null;if(sel==null){sel=new JSONObject();sel.put("sessionId","widget-"+UUID.randomUUID());sel.put("id","free");sel.put("title","Serbest Zikir");sel.put("target",0);sel.put("startedAt",new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSXXX",Locale.US).format(new Date()));}incoming.put("selection",sel);}
        prefs(c).edit().putString("data",incoming.toString()).commit();refresh(c);
    }
    static synchronized JSONArray pending(Context c,String owner){JSONArray out=new JSONArray(),all=array(prefs(c).getString("pending","[]"));for(int i=0;i<all.length();i++){JSONObject r=all.optJSONObject(i);if(r!=null&&owner.equals(r.optString("owner")))out.put(r);}return out;}
    static synchronized void ack(Context c,JSONArray acknowledged){JSONArray all=array(prefs(c).getString("pending","[]")),keep=new JSONArray();for(int i=0;i<all.length();i++){JSONObject r=all.optJSONObject(i);boolean done=false;for(int j=0;j<acknowledged.length();j++){JSONObject a=acknowledged.optJSONObject(j);if(a!=null&&r!=null&&a.optString("id").equals(r.optString("id"))&&a.optLong("total")==r.optLong("total")){done=true;break;}}if(!done&&r!=null){for(int j=0;j<acknowledged.length();j++){JSONObject a=acknowledged.optJSONObject(j);if(a!=null&&a.optString("id").equals(r.optString("id")))try{r.put("applied",Math.max(r.optLong("applied"),a.optLong("total")));}catch(JSONException ignored){}}keep.put(r);}}prefs(c).edit().putString("pending",keep.toString()).commit();}
    static synchronized void increment(Context c,Intent intent){try{
        JSONObject d=data(c),sel=selection(d);if(sel==null||!owner(d).equals(intent.getStringExtra("owner"))||!sel.optString("sessionId").equals(intent.getStringExtra("session")))return;
        JSONArray list=array(prefs(c).getString("pending","[]"));JSONObject entry=null;
        for(int i=0;i<list.length();i++){JSONObject r=list.optJSONObject(i);if(r!=null&&owner(d).equals(r.optString("owner"))&&sel.optString("sessionId").equals(r.optJSONObject("selection").optString("sessionId"))){entry=r;break;}}
        if(entry==null){if(list.length()>=300)return;entry=new JSONObject();entry.put("id",UUID.randomUUID().toString());entry.put("owner",owner(d));entry.put("selection",sel);entry.put("total",0);list.put(entry);}
        entry.put("total",Math.min(1000000,entry.optLong("total")+1));prefs(c).edit().putString("pending",list.toString()).commit();refresh(c);
    }catch(Exception ignored){}}
    @Override public void onReceive(Context c,Intent i){super.onReceive(c,i);if(ADD.equals(i.getAction()))increment(c,i);else refresh(c);}
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options){refresh(c);}
    @Override public void onDisabled(Context c){refresh(c);}
    static PendingIntent open(Context c,String route){Intent i=new Intent(c,MainActivity.class).setAction("nur.widget."+route).putExtra("nur_widget_route",route).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);return PendingIntent.getActivity(c,route.hashCode(),i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static PendingIntent alarm(Context c){return PendingIntent.getBroadcast(c,210000011,new Intent(c,NurWidgetProvider.class).setAction(REFRESH),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static String str(JSONObject o,String k,String fallback){return o==null?fallback:o.optString(k,fallback);}
    static final class PrayerState {
        JSONArray today;JSONObject next;String location="Konum için NUR’u açın";long nextAt=0;
        PrayerState(JSONObject data,long now){try{location=data.optString("location",location);JSONArray days=data.optJSONArray("days");if(days==null)return;String todayKey=NurPrayerCard.day(now);
          for(int i=0;i<days.length();i++){JSONObject day=days.optJSONObject(i);if(day==null)continue;JSONArray times=day.optJSONArray("times");if(times==null||times.length()!=6)continue;long prev=0;boolean valid=true;for(int j=0;j<6;j++){JSONObject r=times.optJSONObject(j);long at=r==null?0:r.optLong("at");if(at<=prev||!NurPrayerCard.day(at).equals(day.optString("date"))||!r.optString("time").matches("\\d{2}:\\d{2}")){valid=false;break;}prev=at;}if(!valid)continue;
            if(todayKey.equals(day.optString("date")))today=times;
            for(int j=0;j<6;j++){JSONObject r=times.getJSONObject(j);long at=r.getLong("at");if(at>now&&(nextAt==0||at<nextAt)){next=r;nextAt=at;}}
          }if(today==null||nextAt>NurPrayerCard.midnight(now)+86400000L){next=null;nextAt=0;}
        }catch(Exception ignored){today=null;next=null;nextAt=0;}}
    }
    static JSONObject daily(Context c){JSONArray verses=array(prefs(c).getString("verses","[]"));if(verses.length()==0)return new JSONObject();long index=Math.floorDiv(System.currentTimeMillis()+10800000L,86400000L);return verses.optJSONObject((int)Math.floorMod(index,verses.length()));}
    static synchronized void refresh(Context c){
        AppWidgetManager manager=AppWidgetManager.getInstance(c);JSONObject d=data(c);long now=System.currentTimeMillis();PrayerState prayer=new PrayerState(object(prefs(c).getString("prayers","{}")),now);boolean any=false;
        for(int kind=0;kind<TYPES.length;kind++){int[] ids=manager.getAppWidgetIds(new ComponentName(c,TYPES[kind]));if(ids.length==0)continue;any=true;
            for(int id:ids){RemoteViews v=new RemoteViews(c.getPackageName(),LAYOUTS[kind]);v.setOnClickPendingIntent(R.id.widget_root,open(c,kind==3?"dhikr":kind==2?"verse":"home"));
                if(kind<=1){v.setTextViewText(R.id.widget_location,prayer.location);v.setTextViewText(R.id.widget_subtitle,prayer.today==null?"Güncel vakitler için NUR’u açın":NurPrayerCard.day(now)+" · Türkiye saati");}
                if(kind==0){v.setTextViewText(R.id.widget_title,prayer.next==null?"Sıradaki Vakit":prayer.next.optString("label"));v.setTextViewText(R.id.widget_time,prayer.next==null?"—":prayer.next.optString("time"));v.setViewVisibility(R.id.widget_countdown,prayer.nextAt>now?View.VISIBLE:View.GONE);v.setChronometerCountDown(R.id.widget_countdown,true);v.setChronometer(R.id.widget_countdown,SystemClock.elapsedRealtime()+Math.max(0,prayer.nextAt-now),"Kalan %s",prayer.nextAt>now);}
                if(kind==1){int[] vals={R.id.widget_value_0,R.id.widget_value_1,R.id.widget_value_2,R.id.widget_value_3,R.id.widget_value_4,R.id.widget_value_5};int[] labs={R.id.widget_label_0,R.id.widget_label_1,R.id.widget_label_2,R.id.widget_label_3,R.id.widget_label_4,R.id.widget_label_5};for(int k=0;k<6;k++){JSONObject t=prayer.today==null?null:prayer.today.optJSONObject(k);v.setTextViewText(vals[k],str(t,"time","—"));boolean active=t!=null&&t.optLong("at")==prayer.nextAt;v.setTextColor(vals[k],Color.parseColor(active?"#A87918":"#173754"));v.setTextColor(labs[k],Color.parseColor(active?"#A87918":"#173754"));}}
                if(kind==2){JSONObject verse=daily(c);v.setTextViewText(R.id.widget_verse,verse.optString("text","Oku, düşün, hayatına taşı"));v.setTextViewText(R.id.widget_reference,verse.optString("reference",""));}
                if(kind==3){JSONObject sel=selection(d);long count=Math.max(0,d.optLong("count"));JSONArray pending=pending(c,owner(d));for(int k=0;k<pending.length();k++){JSONObject r=pending.optJSONObject(k);if(sel!=null&&r!=null&&r.optJSONObject("selection").optString("sessionId").equals(sel.optString("sessionId")))count+=Math.max(0,r.optLong("total")-r.optLong("applied"));}long target=sel==null?0:sel.optLong("target");v.setTextViewText(R.id.widget_title,str(sel,"title","Zikirmatik"));v.setTextViewText(R.id.widget_counter,count+(target>0?" / "+target:""));v.setBoolean(R.id.widget_add,"setEnabled",sel!=null);if(sel!=null){Intent i=new Intent(c,NurWidgetProvider.class).setAction(ADD).putExtra("owner",owner(d)).putExtra("session",sel.optString("sessionId"));v.setOnClickPendingIntent(R.id.widget_add,PendingIntent.getBroadcast(c,210000012,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));}}
                if(kind==4){JSONObject bookmark=d.optJSONObject("bookmark"),mushaf=d.optJSONObject("mushaf");v.setTextViewText(R.id.widget_mushaf_position,mushaf==null?"Okumaya başla":mushaf.optInt("page")==0?"Fâtiha":"Sayfa "+mushaf.optInt("page"));v.setTextViewText(R.id.widget_meal_position,bookmark==null?"Okumaya başla":bookmark.optString("surahName")+" · "+(bookmark.optInt("ayahIndex")+1)+". ayet");v.setOnClickPendingIntent(R.id.widget_mushaf,open(c,"mushaf"));v.setOnClickPendingIntent(R.id.widget_meal,open(c,"meal"));}
                manager.updateAppWidget(id,v);
            }
        }
        AlarmManager alarms=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);alarms.cancel(alarm(c));if(!any)return;long at=Math.min(prayer.nextAt>now?prayer.nextAt+1000:Long.MAX_VALUE,NurPrayerCard.midnight(now));try{if(Build.VERSION.SDK_INT<31||alarms.canScheduleExactAlarms())alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));}catch(SecurityException e){alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));}
    }
}
