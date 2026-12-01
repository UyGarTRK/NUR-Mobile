package tr.com.nur.namaz;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.Config;
import android.appwidget.*;
import android.content.*;
import android.widget.*;
import android.view.*;
import org.json.*;
import static org.junit.Assert.*;
@RunWith(RobolectricTestRunner.class)
@Config(sdk=34)
public class NurWidgetsTest {
 Context c;
 @Before public void init(){c=RuntimeEnvironment.getApplication();NurWidgetProvider.prefs(c).edit().clear().commit();}
 @Test public void allFiveLayoutsInflateWithRemoteViews(){for(int layout:NurWidgetProvider.LAYOUTS){RemoteViews rv=new RemoteViews(c.getPackageName(),layout);View v=rv.apply(c,new FrameLayout(c));assertNotNull(v.findViewById(R.id.widget_root));v.measure(View.MeasureSpec.makeMeasureSpec(320,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(180,View.MeasureSpec.EXACTLY));v.layout(0,0,320,180);assertEquals(320,v.getMeasuredWidth());}}
 @Test public void countPersistsAndAcknowledgementDoesNotLoseConcurrentTap()throws Exception {JSONObject d=new JSONObject().put("owner","A").put("count",5);NurWidgetProvider.sync(c,d);JSONObject sel=NurWidgetProvider.selection(NurWidgetProvider.data(c));Intent add=new Intent().setAction(NurWidgetProvider.ADD).putExtra("owner","A").putExtra("session",sel.getString("sessionId"));NurWidgetProvider.increment(c,add);JSONArray first=NurWidgetProvider.pending(c,"A");assertEquals(1,first.getJSONObject(0).getInt("total"));NurWidgetProvider.increment(c,add);NurWidgetProvider.ack(c,first);JSONArray second=NurWidgetProvider.pending(c,"A");assertEquals(2,second.getJSONObject(0).getInt("total"));assertEquals(1,second.getJSONObject(0).getInt("applied"));assertEquals(0,NurWidgetProvider.pending(c,"B").length());NurWidgetProvider.ack(c,second);assertEquals(0,NurWidgetProvider.pending(c,"A").length());}
 @Test public void oldAccountClickCannotChangeNewAccount()throws Exception {NurWidgetProvider.sync(c,new JSONObject().put("owner","A"));JSONObject sel=NurWidgetProvider.selection(NurWidgetProvider.data(c));Intent add=new Intent().putExtra("owner","A").putExtra("session",sel.getString("sessionId"));NurWidgetProvider.sync(c,new JSONObject().put("owner","B"));NurWidgetProvider.increment(c,add);assertEquals(0,NurWidgetProvider.pending(c,"A").length());assertEquals(0,NurWidgetProvider.pending(c,"B").length());}
 @Test public void expiredPrayerDataNeverClaimsToday()throws Exception {JSONObject p=new JSONObject().put("location","Test").put("days",new JSONArray());assertNull(new NurWidgetProvider.PrayerState(p,System.currentTimeMillis()).today);assertEquals(0,new NurWidgetProvider.PrayerState(p,System.currentTimeMillis()).nextAt);}

 @Test public void allFiveProvidersRefreshAndRoute()throws Exception {
  NurWidgetProvider.sync(c,new JSONObject().put("owner","A").put("count",12).put("selection",new JSONObject().put("sessionId","s1").put("title","Sübhânallah").put("target",33)));
  org.robolectric.shadows.ShadowAppWidgetManager manager=Shadows.shadowOf(AppWidgetManager.getInstance(c));
  for(int k=0;k<5;k++){int id=manager.createWidget(NurWidgetProvider.TYPES[k].asSubclass(AppWidgetProvider.class),NurWidgetProvider.LAYOUTS[k]);View view=manager.getViewFor(id);assertNotNull(view);if(k==3)assertTrue(view.getContentDescription().toString().contains("12 / 33"));if(k==4){view.findViewById(R.id.widget_mushaf).performClick();assertEquals("mushaf",Shadows.shadowOf((android.app.Application)c).getNextStartedActivity().getStringExtra("nur_widget_route"));}manager.reconstructWidgetViewAsIfPhoneWasRotated(id);assertNotNull(manager.getViewFor(id));}
 }
 @Test public void prayerBoundaryAndMissingDay()throws Exception {
  long noon=java.time.OffsetDateTime.parse("2026-11-30T12:00:00+03:00").toInstant().toEpochMilli();JSONArray times=new JSONArray();String[] hours={"05:00","07:00","12:00","15:00","18:00","20:00"};for(String hour:hours)times.put(new JSONObject().put("time",hour).put("label",hour).put("at",java.time.OffsetDateTime.parse("2026-11-30T"+hour+":00+03:00").toInstant().toEpochMilli()));JSONObject p=new JSONObject().put("days",new JSONArray().put(new JSONObject().put("date","2026-11-30").put("times",times)));
  assertEquals("15:00",new NurWidgetProvider.PrayerState(p,noon).next.getString("time"));assertEquals("12:00",new NurWidgetProvider.PrayerState(p,noon-1).next.getString("time"));assertNull(new NurWidgetProvider.PrayerState(p,noon+86400000L).today);
 }

 @Test @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE)
 public void renderNativeWidgetPreviews()throws Exception {
  NurWidgetProvider.sync(c,new JSONObject().put("owner","preview").put("count",12).put("selection",new JSONObject().put("sessionId","preview").put("title","Sübhânallah").put("target",33)).put("mushaf",new JSONObject().put("page",42)).put("bookmark",new JSONObject().put("surahName","Bakara").put("ayahIndex",30)));
  JSONObject data=NurWidgetProvider.data(c);long now=java.time.OffsetDateTime.parse("2026-11-30T15:21:00+03:00").toInstant().toEpochMilli();JSONArray times=new JSONArray();String[] hours={"05:34","06:54","12:50","16:03","18:35","19:51"},labels={"İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"};for(int i=0;i<6;i++)times.put(new JSONObject().put("time",hours[i]).put("label",labels[i]).put("at",java.time.OffsetDateTime.parse("2026-11-30T"+hours[i]+":00+03:00").toInstant().toEpochMilli()));NurWidgetProvider.PrayerState prayer=new NurWidgetProvider.PrayerState(new JSONObject().put("location","Bucak, Burdur").put("days",new JSONArray().put(new JSONObject().put("date","2026-11-30").put("times",times))),now);
  java.io.File dir=new java.io.File("../../docs/widget-preview");dir.mkdirs();
  for(int k=0;k<5;k++){int[] rect=NurWidgetArtwork.CROPS[k];int w=rect[2]-rect[0],h=rect[3]-rect[1];RemoteViews remote=new RemoteViews(c.getPackageName(),NurWidgetProvider.LAYOUTS[k]);remote.setImageViewBitmap(R.id.widget_art,NurWidgetArtwork.draw(c,k,data,prayer,new JSONObject(),12,now,w,h));if(k==0){remote.setTextViewTextSize(R.id.widget_countdown,android.util.TypedValue.COMPLEX_UNIT_PX,26);remote.setTextViewText(R.id.widget_countdown,"Kalan süre 00:42");}View view=remote.apply(c,new FrameLayout(c));view.measure(View.MeasureSpec.makeMeasureSpec(w,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(h,View.MeasureSpec.EXACTLY));view.layout(0,0,w,h);android.graphics.Bitmap bitmap=android.graphics.Bitmap.createBitmap(w,h,android.graphics.Bitmap.Config.ARGB_8888);view.draw(new android.graphics.Canvas(bitmap));try(java.io.FileOutputStream f=new java.io.FileOutputStream(new java.io.File(dir,"widget-"+(k+1)+".png"))){bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG,100,f);}bitmap.recycle();
   for(int width:new int[]{110,170,250,340}){android.graphics.Bitmap small=NurWidgetArtwork.draw(c,k,data,prayer,new JSONObject(),123456,now,width*2,220);assertEquals(width*2,small.getWidth());small.recycle();}
  }
 }
}
