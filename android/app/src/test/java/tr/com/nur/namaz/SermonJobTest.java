package tr.com.nur.namaz;
import android.content.*;
import android.app.job.*;
import java.io.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.*;
import static org.junit.Assert.*;
@RunWith(RobolectricTestRunner.class)
@Config(sdk=34)
public class SermonJobTest {
 @Test public void rss()throws Exception{
  String feed="<rss><channel><item><title><![CDATA[11 Aralık 2026 - Cuma Hutbesi]]></title><description><![CDATA[<b>Haftanın konusu</b>]]></description></item></channel></rss>";
  assertEquals("Haftanın konusu",SermonJob.find(new ByteArrayInputStream(feed.getBytes("UTF-8")),"2026-12-11"));
  assertNull(SermonJob.find(new ByteArrayInputStream(feed.getBytes("UTF-8")),"2026-12-18"));
 }
 @Test public void settings()throws Exception{
  Context c=RuntimeEnvironment.getApplication();
  JobScheduler jobs=c.getSystemService(JobScheduler.class);
  SermonJob.configure(c,true,"test",SermonJob.friday());
  assertNotNull(jobs.getPendingJob(SermonJob.JOB));
  assertTrue(SermonJob.publish(c,SermonJob.friday(),"Deneme"));
  assertEquals(0,c.getSystemService(android.app.NotificationManager.class).getActiveNotifications().length);
  SermonJob.configure(c,false,"","");
  assertNull(jobs.getPendingJob(SermonJob.JOB));
 }

 @Test public void delivery()throws Exception{
  Context c=RuntimeEnvironment.getApplication();
  android.app.NotificationManager nm=c.getSystemService(android.app.NotificationManager.class);
  nm.createNotificationChannel(new android.app.NotificationChannel("general","Test",4));
  SermonJob.configure(c,true,"general","");
  String day=SermonJob.friday();
  assertTrue(SermonJob.publish(c,day,"Test hutbesi"));
  assertEquals(1,nm.getActiveNotifications().length);
  android.app.Notification notification=nm.getActiveNotifications()[0].getNotification();
  assertEquals("Test hutbesi",notification.extras.getString("android.text"));
  Intent tap=Shadows.shadowOf(notification.contentIntent).getSavedIntent();
  assertEquals(day,new org.json.JSONObject(tap.getStringExtra("LocalNotficationObject")).getJSONObject("extra").getJSONObject("route").getString("id"));
  nm.cancel(SermonJob.NOTICE);
  assertTrue(SermonJob.publish(c,day,"Tekrar"));
  assertEquals(0,nm.getActiveNotifications().length);
 }
}
