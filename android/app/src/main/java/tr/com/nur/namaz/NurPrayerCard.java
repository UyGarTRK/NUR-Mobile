package tr.com.nur.namaz;

import android.app.*;
import android.content.*;
import android.os.*;
import android.graphics.Color;
import android.widget.RemoteViews;
import org.json.*;
import java.text.SimpleDateFormat;
import java.util.*;

/** Silent prayer overview. Independent of audible prayer/reminder notification IDs. */
public final class NurPrayerCard extends BroadcastReceiver {
    static final String PREFS="nur_prayer_card", CHANNEL="nur-prayer-overview-v1";
    static final int ID=210000001, ALARM=210000002;
    static final String DISMISSED="tr.com.nur.namaz.PRAYER_CARD_DISMISSED";
    static SharedPreferences prefs(Context c){return c.getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
    static final TimeZone ZONE=TimeZone.getTimeZone("Europe/Istanbul");
    static String day(long time){SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd",Locale.US);f.setTimeZone(ZONE);return f.format(new Date(time));}
    static long midnight(long now){Calendar c=Calendar.getInstance(ZONE);c.setTimeInMillis(now);c.add(Calendar.DAY_OF_YEAR,1);c.set(Calendar.HOUR_OF_DAY,0);c.set(Calendar.MINUTE,0);c.set(Calendar.SECOND,1);c.set(Calendar.MILLISECOND,0);return c.getTimeInMillis();}
    static PendingIntent alarm(Context c){return PendingIntent.getBroadcast(c,ALARM,new Intent(c,NurPrayerCard.class).setAction("tr.com.nur.namaz.REFRESH_PRAYER_CARD"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static PendingIntent backup(Context c){
        return PendingIntent.getBroadcast(c,ALARM,new Intent(c,NurPrayerCard.class)
            .setAction("tr.com.nur.namaz.PRAYER_CARD_FALLBACK"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    static void schedule(Context c,AlarmManager am,long wake){
        // Keep a separate inexact fallback if exact access is revoked while the app is closed.
        // Normal refresh cancels it before it fires. Same PendingIntent replaces the old alarm.
        PendingIntent primary=alarm(c);
        if(Build.VERSION.SDK_INT<31||am.canScheduleExactAlarms()){
            try{
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,wake,primary);
                if(Build.VERSION.SDK_INT>=31)am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,wake+60000L,backup(c));
                return;
            }catch(SecurityException revoked){ /* permission changed while scheduling */ }
        }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,wake,primary);
        am.cancel(backup(c));
    }
    static void stop(Context c,AlarmManager am,NotificationManager nm){
        am.cancel(alarm(c));am.cancel(backup(c));nm.cancel(ID);
    }
    static boolean allowed(Context c){NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);if(Build.VERSION.SDK_INT>=26){NotificationChannel channel=nm.getNotificationChannel(CHANNEL);if(channel!=null&&channel.getImportance()==NotificationManager.IMPORTANCE_NONE)return false;}return nm.areNotificationsEnabled() && (Build.VERSION.SDK_INT<33||c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")==android.content.pm.PackageManager.PERMISSION_GRANTED);}
    static void refresh(Context c){refresh(c,System::currentTimeMillis);}
    static synchronized void refresh(Context c,java.util.function.LongSupplier clock){
        SharedPreferences p=prefs(c);NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
        AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        if(!p.getBoolean("enabled",true)||!allowed(c)){stop(c,am,nm);return;}
        if(Build.VERSION.SDK_INT>=26){NotificationChannel channel=new NotificationChannel(CHANNEL,"Salât • Günlük vakit kartı",NotificationManager.IMPORTANCE_LOW);channel.setDescription("Sessiz günlük namaz vakitleri");channel.setSound(null,null);channel.enableVibration(false);nm.createNotificationChannel(channel);if(nm.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE){stop(c,am,nm);return;}}
        long now=clock.getAsLong(),nextAt=0;String nextLabel="",today=day(now),location="Konum seçilmedi";JSONArray rows=new JSONArray();boolean validToday=false;String nextTime="";
        try{
            JSONObject data=new JSONObject(p.getString("data","{}"));location=data.optString("location","Konum seçilmedi");JSONArray days=data.optJSONArray("days");
            if(days!=null)for(int d=0;d<days.length();d++){
                JSONObject entry=days.getJSONObject(d);JSONArray values=entry.optJSONArray("times");if(values==null||values.length()!=6)continue;
                String date=entry.optString("date");boolean valid=true;long previous=0;
                for(int i=0;i<6;i++){JSONObject row=values.getJSONObject(i);long at=row.optLong("at");String time=row.optString("time");if(at<=previous||!day(at).equals(date)||!time.matches("\\d{2}:\\d{2}")){valid=false;break;}previous=at;}
                if(!valid)continue;
                if(today.equals(date)){rows=values;validToday=true;}
                for(int i=0;i<6;i++){JSONObject row=values.getJSONObject(i);long at=row.getLong("at");if(at>now&&(nextAt==0||at<nextAt)){nextAt=at;nextLabel=row.optString("label");nextTime=row.optString("time");}}
            }
        }catch(JSONException ignored){validToday=false;}
        // Never show a future plan as today's data or count down across a missing day.
        if(!validToday||nextAt>0&&!day(nextAt).equals(today)&&!day(nextAt).equals(day(midnight(now)))){nextAt=0;}
        if(!validToday){stop(c,am,nm);return;}
        long wake=nextAt>now?Math.min(midnight(now),nextAt):midnight(now);
        schedule(c,am,wake);
        String title=validToday?(nextAt>0?(!today.equals(day(nextAt))?"Yarın: ":"Sıradaki: ")+nextLabel+" · "+nextTime:"Bugünün vakitleri tamamlandı"):"Güncel vakitler gerekli";
        String summary=validToday?(nextAt>0?"Sıradaki vakte kalan süre":"Yeni gün için Salât’ı açın") : "Konumu ve güncel vakitleri almak için Salât’ı açın.";
        StringBuilder all=new StringBuilder();
        if(validToday)for(int i=0;i<6;i++){JSONObject row=rows.optJSONObject(i);if(i>0)all.append(i==3?"\n":" · ");all.append(row.optString("label")).append(' ').append(row.optString("time"));}
        PendingIntent open=PendingIntent.getActivity(c,ID,new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        PendingIntent dismissed=PendingIntent.getBroadcast(c,ID,new Intent(c,NurPrayerCard.class).setAction(DISMISSED),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_nur)
            .setLargeIcon(android.graphics.BitmapFactory.decodeResource(c.getResources(),R.drawable.salat_notification_logo))
            .setColor(Color.rgb(16,70,56)).setContentTitle(title).setContentText(summary).setSubText(location).setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setVisibility(Notification.VISIBILITY_PRIVATE).setCategory(Notification.CATEGORY_STATUS).setPriority(Notification.PRIORITY_LOW).setDeleteIntent(dismissed);
        int style=p.getInt("style",SalatPrayerTheme.DEFAULT);
        if(validToday&&style>=4&&style<=6){
            RemoteViews themed=SalatPrayerTheme.view(c,style,rows,nextLabel,nextTime,nextAt,clock.getAsLong(),title+"\n"+all);
            RemoteViews compact=SalatPrayerTheme.view(c,style,rows,nextLabel,nextTime,nextAt,clock.getAsLong(),title+"\n"+all,true);
            b.setCustomContentView(compact).setCustomBigContentView(themed);
        }else if(validToday&&(style==2||style==3)){
            RemoteViews v=new RemoteViews(c.getPackageName(),style==2?R.layout.nur_prayer_grid:R.layout.nur_prayer_next);
            v.setTextViewText(R.id.card_title,title);
            if(style==2){int[] ids={R.id.time_0,R.id.time_1,R.id.time_2,R.id.time_3,R.id.time_4,R.id.time_5};for(int i=0;i<6;i++){JSONObject row=rows.optJSONObject(i);v.setInt(ids[i],"setBackgroundResource",row.optLong("at")==nextAt?R.drawable.nur_card_tile_active:R.drawable.nur_card_tile);v.setTextViewText(ids[i],(row.optLong("at")==nextAt?"› ":"")+row.optString("label")+"\n"+row.optString("time"));}}
            else{v.setTextViewText(R.id.card_times,all.toString());v.setTextViewText(R.id.card_caption,summary);v.setViewVisibility(R.id.card_countdown,nextAt>0?android.view.View.VISIBLE:android.view.View.GONE);if(nextAt>0){v.setBoolean(R.id.card_countdown,"setCountDown",true);v.setChronometer(R.id.card_countdown,SystemClock.elapsedRealtime()+Math.max(0L,nextAt-clock.getAsLong()),null,true);}}
            b.setStyle(new Notification.DecoratedCustomViewStyle()).setCustomBigContentView(v);
        }else b.setStyle(new Notification.BigTextStyle().bigText(validToday?all.toString():summary));
        if(style<4&&nextAt>0)b.setWhen(nextAt).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
        // System UI keeps a Chronometer running past zero if Android delays our receiver.
        // Expire only the old notification, never the independent renewal alarm.
        long remaining=wake-clock.getAsLong();
        if(remaining<=0){nm.cancel(ID);return;}
        if(Build.VERSION.SDK_INT>=26)b.setTimeoutAfter(remaining);
        Notification card=b.build();
        card.flags|=Notification.FLAG_NO_CLEAR;
        nm.notify(ID,card);
    }
    @Override public void onReceive(Context c,Intent i){refresh(c);}
}

