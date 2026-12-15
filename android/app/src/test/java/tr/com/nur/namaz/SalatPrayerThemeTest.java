package tr.com.nur.namaz;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.view.*;
import android.widget.*;
import org.json.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.*;
import static org.junit.Assert.*;
@RunWith(RobolectricTestRunner.class)
@Config(sdk=34)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class SalatPrayerThemeTest {
    Context ctx;
    @Before public void init(){ctx=RuntimeEnvironment.getApplication();NurPrayerCard.prefs(ctx).edit().clear().commit();}
    private long time(String date,String hour){
        return java.time.OffsetDateTime.parse(date+"T"+hour+":00+03:00").toInstant().toEpochMilli();
    }
    @Test public void yatsiBoundaryAndDelayedDelivery() throws Exception {
        Shadows.shadowOf((Application)ctx).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS);
        NotificationManager manager=ctx.getSystemService(NotificationManager.class);
        AlarmManager alarms=ctx.getSystemService(AlarmManager.class);
        JSONArray days=new JSONArray();
        String[] names={"İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"};
        for(String date:new String[]{"2026-12-15","2026-12-16"}){
            String[] hours={"06:31","07:58","12:58","15:27","17:48","19:09"};
            JSONArray times=new JSONArray();
            for(int i=0;i<6;i++)times.put(new JSONObject().put("label",names[i]).put("time",hours[i]).put("at",time(date,hours[i])));
            days.put(new JSONObject().put("date",date).put("times",times));
        }
        NurPrayerCard.prefs(ctx).edit().putString("data",new JSONObject().put("days",days).toString()).commit();
        long yatsi=time("2026-12-15","19:09");
        org.robolectric.shadows.ShadowAlarmManager.setCanScheduleExactAlarms(true);
        NurPrayerCard.refresh(ctx,()->yatsi-60000);
        Notification card=Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID);
        assertNotNull(card);
        assertEquals("Sıradaki: Yatsı · 19:09",card.extras.getString(Notification.EXTRA_TITLE));
        assertEquals(60000,card.getTimeoutAfter());
        assertEquals(yatsi,Shadows.shadowOf(alarms).peekNextScheduledAlarm().getTriggerAtMs());
        assertEquals(2,Shadows.shadowOf(alarms).getScheduledAlarms().size());
        org.robolectric.shadows.ShadowAlarmManager.setCanScheduleExactAlarms(false);
        for(long now:new long[]{yatsi,time("2026-12-15","20:31"),time("2026-12-16","00:01")}){
            NurPrayerCard.refresh(ctx,()->now);
            card=Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID);
            assertTrue(card.extras.getString(Notification.EXTRA_TITLE).endsWith("İmsak · 06:31"));
            assertEquals(1,Shadows.shadowOf(alarms).getScheduledAlarms().size());
            assertEquals(Math.min(NurPrayerCard.midnight(now),time("2026-12-16","06:31"))-now,card.getTimeoutAfter());
            for(RemoteViews rv:new RemoteViews[]{card.contentView,card.bigContentView}){
                Chronometer clock=rv.apply(ctx,new FrameLayout(ctx)).findViewById(R.id.card_countdown);
                assertTrue(clock.isCountDown());
                assertEquals(time("2026-12-16","06:31")-now,clock.getBase()-android.os.SystemClock.elapsedRealtime());
            }
        }
    }
    @Test public void render() throws Exception {
        long now=java.time.OffsetDateTime.parse("2026-12-14T15:21:00+03:00").toInstant().toEpochMilli();
        JSONArray rows=new JSONArray();
        String[] names={"İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"},times={"05:34","06:54","12:50","16:03","18:35","19:51"};
        for(int i=0;i<6;i++)rows.put(new JSONObject().put("label",names[i]).put("time",times[i]).put("at",java.time.OffsetDateTime.parse("2026-12-14T"+times[i]+":00+03:00").toInstant().toEpochMilli()));
        Activity activity=Robolectric.buildActivity(Activity.class).setup().get();
        for(int style=4;style<=6;style++){
            for(boolean small:new boolean[]{false,true})for(int width:new int[]{260,330}){
                int height=small?48:94;
                RemoteViews rv=SalatPrayerTheme.view(ctx,style,rows,"İkindi","16:03",now+2520000,now,"İkindi",small);
                View v=rv.apply(activity,new FrameLayout(activity));activity.setContentView(v);Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
                v.measure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(height,View.MeasureSpec.EXACTLY));
                v.layout(0,0,width,height);
                Chronometer clock=v.findViewById(R.id.card_countdown);
                assertTrue(clock.isCountDown());
                assertTrue(clock.getText().length()>3);
                Bitmap b=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
                v.draw(new Canvas(b));
                int bright=0;
                for(int x=clock.getLeft();x<clock.getRight();x++)for(int y=small?2:24;y<(small?20:53);y++){
                    int red=Color.red(b.getPixel(x,y));
                    if(style==5?red<90:red>180)bright++;
                }
                assertTrue("Countdown missing",bright>25);
                java.io.File file=new java.io.File("build/"+(small?"compact-":"theme-")+style+"-"+width+".png");
                try(java.io.FileOutputStream out=new java.io.FileOutputStream(file)){b.compress(Bitmap.CompressFormat.PNG,100,out);}
            }
        }
    }
    @Test public void firstOpenAndTomorrow() throws Exception {
        Shadows.shadowOf((Application)ctx).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS);
        NotificationManager manager=ctx.getSystemService(NotificationManager.class);
        NurPrayerCard.refresh(ctx);
        assertNull(Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID));
        long now=System.currentTimeMillis();
        JSONArray days=new JSONArray();
        for(int d=0;d<2;d++){
            String date=NurPrayerCard.day(now+d*86400000L);
            JSONArray times=new JSONArray();
            for(int n=0;n<6;n++){
                String hour="0"+n+":00";
                times.put(new JSONObject().put("label",n==0?"İmsak":"Test").put("time",hour)
                    .put("at",java.time.OffsetDateTime.parse(date+"T"+hour+":00+03:00").toInstant().toEpochMilli()));
            }
            days.put(new JSONObject().put("date",date).put("times",times));
        }
        NurPrayerCard.prefs(ctx).edit().putString("data",new JSONObject().put("days",days).toString()).commit();
        NurPrayerCard.refresh(ctx);
        Notification card=Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID);
        assertNotNull(card);
        assertEquals(R.drawable.ic_stat_nur,card.getSmallIcon().getResId());
        assertNotNull(card.getLargeIcon());
        assertEquals(R.layout.salat_prayer_theme,card.bigContentView.getLayoutId());
        if(now>=days.getJSONObject(0).getJSONArray("times").getJSONObject(5).getLong("at"))
            assertEquals("Yarın: İmsak · 00:00",card.extras.getString(Notification.EXTRA_TITLE));
        assertEquals(R.layout.salat_prayer_compact,card.contentView.getLayoutId());
        assertTrue((card.flags&Notification.FLAG_NO_CLEAR)!=0);
        assertTrue((card.flags&Notification.FLAG_ONGOING_EVENT)!=0);
        assertTrue(card.actions==null||card.actions.length==0);
        assertNotNull(card.deleteIntent);
        manager.cancel(NurPrayerCard.ID);
        Intent dismissed=Shadows.shadowOf(card.deleteIntent).getSavedIntent();
        assertEquals(NurPrayerCard.DISMISSED,dismissed.getAction());
        assertEquals(NurPrayerCard.class.getName(),dismissed.getComponent().getClassName());
        // Robolectric records explicit broadcasts without instantiating manifest receivers.
        assertNotNull(ctx.getPackageManager().getReceiverInfo(dismissed.getComponent(),0));
        card.deleteIntent.send();
        Intent sent=Shadows.shadowOf((Application)ctx).getBroadcastIntents().stream()
            .filter(intent->NurPrayerCard.DISMISSED.equals(intent.getAction())).findFirst().get();
        new NurPrayerCard().onReceive(ctx,sent);
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
        assertNotNull(Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID));
        NurPrayerCard.prefs(ctx).edit().putBoolean("enabled",false).commit();
        new NurPrayerCard().onReceive(ctx,new Intent(NurPrayerCard.DISMISSED));
        assertNull(Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID));
    }
}
