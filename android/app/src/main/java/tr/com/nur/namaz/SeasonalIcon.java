package tr.com.nur.namaz;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.*;

public final class SeasonalIcon extends BroadcastReceiver {
    private static final String[] NAMES={"Default","Friday","Kandil","Ramazan","Kurban"};
    private static final int ENABLE=PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    private static final int DISABLE=PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
    private static final int KEEP=PackageManager.DONT_KILL_APP;
    private static final Properties days=new Properties();

    @Override public void onReceive(Context context, Intent intent){ refresh(context); }

    static String select(Context c, Calendar now){
        if(days.isEmpty()){
            try(InputStream input=c.getResources().openRawResource(R.raw.salat_icon_days)){
                days.load(input);
            }catch(java.io.IOException e){Log.w("SalatIcon","Calendar unavailable",e);}
        }
        SimpleDateFormat format=new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        format.setTimeZone(now.getTimeZone());
        String date=format.format(now.getTime());
        return ReligiousCalendarJob.store(c).getString(date,days.getProperty(date,now.get(Calendar.DAY_OF_WEEK)==Calendar.FRIDAY?"Friday":"Default"));
    }

    static void refresh(Context context){
        Context c=context.getApplicationContext();
        Calendar now=Calendar.getInstance(TimeZone.getDefault(),Locale.US);
        try{ ReligiousCalendarJob.schedule(c); }
        catch(RuntimeException e){ Log.w("SalatIcon","Calendar sync deferred",e); }
        try{ apply(c,select(c,now)); }
        catch(RuntimeException e){ Log.w("SalatIcon","Launcher update failed",e); }
        // Inexact midnight check, independent of prayer alarms and their permissions.
        now.add(Calendar.DATE,1);
        now.set(Calendar.HOUR_OF_DAY,0);
        now.set(Calendar.MINUTE,0);
        now.set(Calendar.SECOND,0);
        now.set(Calendar.MILLISECOND,0);
        try{
            PendingIntent tick=PendingIntent.getBroadcast(c,0,new Intent(c,SeasonalIcon.class),PendingIntent.FLAG_IMMUTABLE);
            c.getSystemService(AlarmManager.class).set(AlarmManager.RTC,now.getTimeInMillis(),tick);
        }catch(RuntimeException e){Log.w("SalatIcon","Next check deferred",e);}
    }

    static void apply(Context context,String name){
        if(!Arrays.asList(NAMES).contains(name))return;
        PackageManager pm=context.getPackageManager();
        ComponentName target=null;
        List<ComponentName> old=new ArrayList<>();
        for(String key:NAMES){
            ComponentName alias=new ComponentName(context,SeasonalIcon.class.getPackage().getName()+".Salat"+key);
            int state=pm.getComponentEnabledSetting(alias);
            boolean on=state==ENABLE||(state==PackageManager.COMPONENT_ENABLED_STATE_DEFAULT&&key.equals("Default"));
            if(key.equals(name)){if(!on)target=alias;}
            else if(on)old.add(alias);
        }
        if(target==null&&old.isEmpty())return;
        if(Build.VERSION.SDK_INT>=33){
            List<PackageManager.ComponentEnabledSetting> changes=new ArrayList<>();
            if(target!=null)changes.add(new PackageManager.ComponentEnabledSetting(target,ENABLE,KEEP));
            for(ComponentName alias:old)changes.add(new PackageManager.ComponentEnabledSetting(alias,DISABLE,KEEP));
            pm.setComponentEnabledSettings(changes);
        }else{
            // Never leave the package without an enabled launcher entry.
            if(target!=null)pm.setComponentEnabledSetting(target,ENABLE,KEEP);
            for(ComponentName alias:old)pm.setComponentEnabledSetting(alias,DISABLE,KEEP);
        }
    }
}
