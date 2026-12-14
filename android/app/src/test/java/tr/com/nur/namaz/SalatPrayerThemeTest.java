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
    @Test public void render() throws Exception {
        long now=java.time.OffsetDateTime.parse("2026-12-14T15:21:00+03:00").toInstant().toEpochMilli();
        JSONArray rows=new JSONArray();
        String[] names={"İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"},times={"05:34","06:54","12:50","16:03","18:35","19:51"};
        for(int i=0;i<6;i++)rows.put(new JSONObject().put("label",names[i]).put("time",times[i]).put("at",java.time.OffsetDateTime.parse("2026-12-14T"+times[i]+":00+03:00").toInstant().toEpochMilli()));
        Activity activity=Robolectric.buildActivity(Activity.class).setup().get();
        for(int style=4;style<=6;style++){
            for(int width:new int[]{260,330}){
                RemoteViews rv=SalatPrayerTheme.view(ctx,style,rows,"İkindi","16:03",now+2520000,now,"İkindi");
                View v=rv.apply(activity,new FrameLayout(activity));activity.setContentView(v);Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
                v.measure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(94,View.MeasureSpec.EXACTLY));
                v.layout(0,0,width,94);
                Chronometer clock=v.findViewById(R.id.card_countdown);
                assertTrue(clock.isCountDown());
                assertTrue(clock.getText().length()>3);
                Bitmap b=Bitmap.createBitmap(width,94,Bitmap.Config.ARGB_8888);
                v.draw(new Canvas(b));
                int bright=0;
                for(int x=clock.getLeft();x<clock.getRight();x++)for(int y=24;y<53;y++){
                    int red=Color.red(b.getPixel(x,y));
                    if(style==5?red<90:red>180)bright++;
                }
                assertTrue("Countdown missing",bright>25);
                java.io.File file=new java.io.File("build/theme-"+style+"-"+width+".png");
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
        assertEquals(R.layout.salat_prayer_theme,card.bigContentView.getLayoutId());
        if(now>=days.getJSONObject(0).getJSONArray("times").getJSONObject(5).getLong("at"))
            assertEquals("Yarın: İmsak · 00:00",card.extras.getString(Notification.EXTRA_TITLE));
        new NurPrayerCard().onReceive(ctx,new Intent(NurPrayerCard.HIDE));
        assertNull(Shadows.shadowOf(manager).getNotification(NurPrayerCard.ID));
    }
    @Test public void hidePersists(){
        assertTrue(NurPrayerCard.prefs(ctx).getBoolean("enabled",true));
        new NurPrayerCard().onReceive(ctx,new Intent(NurPrayerCard.HIDE));
        NurPrayerCard.refresh(ctx);
        assertFalse(NurPrayerCard.prefs(ctx).getBoolean("enabled",true));
    }
}





