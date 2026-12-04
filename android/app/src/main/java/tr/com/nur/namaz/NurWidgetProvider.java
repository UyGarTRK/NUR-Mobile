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
        JSONArray today;JSONObject next;String location="Konum için Salât’ı açın";long nextAt=0;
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
                long count=Math.max(0,d.optLong("count"));JSONObject sel=selection(d);
                if(kind==3){JSONArray pending=pending(c,owner(d));for(int k=0;k<pending.length();k++){JSONObject row=pending.optJSONObject(k);if(sel!=null&&row!=null&&row.optJSONObject("selection").optString("sessionId").equals(sel.optString("sessionId")))count+=Math.max(0,row.optLong("total")-row.optLong("applied"));}
                    v.setBoolean(R.id.widget_add,"setEnabled",sel!=null);if(sel!=null){Intent add=new Intent(c,NurWidgetProvider.class).setAction(ADD).putExtra("owner",owner(d)).putExtra("session",sel.optString("sessionId"));v.setOnClickPendingIntent(R.id.widget_add,PendingIntent.getBroadcast(c,210000012,add,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));}}
                Bundle options=manager.getAppWidgetOptions(id);int width=Math.max(110,Math.min(600,options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,kind==2||kind==3?170:340)));int height=Math.max(90,Math.min(400,options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,kind==2||kind==3?156:112)));
                int[] crop=NurWidgetArtwork.CROPS[kind];float ratio=(float)(crop[2]-crop[0])/(crop[3]-crop[1]);int contentWidth=Math.min(width,Math.round(height*ratio)),contentHeight=Math.min(height,Math.round(width/ratio));float density=c.getResources().getDisplayMetrics().density;int padX=Math.round((width-contentWidth)*density/2),padY=Math.round((height-contentHeight)*density/2);v.setViewPadding(R.id.widget_root,padX,padY,padX,padY);
                v.setImageViewBitmap(R.id.widget_art,NurWidgetArtwork.draw(c,kind,d,prayer,daily(c),count,now,contentWidth*2,contentHeight*2));
                String description=kind==3?str(sel,"title","Zikirmatik")+", "+count+(sel!=null&&sel.optLong("target")>0?" / "+sel.optLong("target"):""):kind==0?prayer.location+", "+(prayer.next==null?"Güncel vakitler için Salât’ı açın":prayer.next.optString("label")+" "+prayer.next.optString("time")):kind==1?"Günün namaz vakitleri, "+prayer.location:kind==2?"Günün ayeti: "+daily(c).optString("text","Ayeti aç"):"Kaldığın Yerden";
                if(kind==1&&prayer.today!=null)for(int k=0;k<6;k++){JSONObject t=prayer.today.optJSONObject(k);description+=", "+t.optString("label")+" "+t.optString("time");}
                v.setContentDescription(R.id.widget_root,description);
                if(kind==0){v.setViewVisibility(R.id.widget_countdown,prayer.nextAt>now?View.VISIBLE:View.GONE);v.setTextViewTextSize(R.id.widget_countdown,android.util.TypedValue.COMPLEX_UNIT_DIP,Math.max(9,contentWidth*26f/848));v.setChronometerCountDown(R.id.widget_countdown,true);v.setChronometer(R.id.widget_countdown,SystemClock.elapsedRealtime()+Math.max(0,prayer.nextAt-now),"Kalan süre %s",prayer.nextAt>now);}
                if(kind==4){v.setOnClickPendingIntent(R.id.widget_mushaf,open(c,"mushaf"));v.setOnClickPendingIntent(R.id.widget_meal,open(c,"meal"));}
                manager.updateAppWidget(id,v);
            }
        }
        AlarmManager alarms=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);alarms.cancel(alarm(c));if(!any)return;long at=Math.min(prayer.nextAt>now?prayer.nextAt+1000:Long.MAX_VALUE,NurPrayerCard.midnight(now));try{if(Build.VERSION.SDK_INT<31||alarms.canScheduleExactAlarms())alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));}catch(SecurityException e){alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm(c));}
    }
}
