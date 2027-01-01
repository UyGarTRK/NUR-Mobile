package tr.com.nur.namaz;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.Color;
import android.widget.RemoteViews;
import java.util.Locale;
import static tr.com.nur.namaz.TilavetService.*;

public class TilavetWidget extends AppWidgetProvider {
 public static class Classic extends TilavetWidget {}
 public static class Cream extends TilavetWidget {}
 public static class Emerald extends TilavetWidget {}
 public static class Duo extends TilavetWidget {}
 public static class Night extends TilavetWidget {}
 static final Class<?>[] types={Classic.class,Cream.class,Emerald.class,Duo.class,Night.class};
 static final int[] layouts={R.layout.tilavet_a,R.layout.tilavet_b,R.layout.tilavet_c,R.layout.tilavet_d,R.layout.tilavet_e};
 static PendingIntent intent(Context c,Class<?> type,String action){
  return PendingIntent.getBroadcast(c,0,new Intent(c,type).setAction("salat.tilavet."+action),PendingIntent.FLAG_IMMUTABLE);
 }
 static PendingIntent open(Context c){
  return PendingIntent.getActivity(c,76432,new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP).putExtra("nur_widget_route","tilavet"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 }
 public void onReceive(Context c,Intent i){
  String a=i.getAction();
  if(a!=null&&a.startsWith("salat.tilavet."))dispatch(c,a.substring("salat.tilavet.".length()),0,0,0,0,false);
  else super.onReceive(c,i);
 }
 public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c);}
 static String clock(int ms){return String.format(Locale.US,"%02d:%02d",ms/60000,ms/1000%60);}
 static android.graphics.Bitmap cover;
 static RemoteViews view(Context c,int n){
  init(c);
  RemoteViews r=new RemoteViews(c.getPackageName(),layouts[n]);
  if(n==1){
   if(cover==null)try(java.io.InputStream in=c.getAssets().open("public/quran-design/tilavet.png")){
    android.graphics.BitmapFactory.Options opts=new android.graphics.BitmapFactory.Options();
    opts.inSampleSize=8;
    cover=android.graphics.BitmapFactory.decodeStream(in,null,opts);
   }catch(java.io.IOException ignored){}
   if(cover!=null)r.setImageViewBitmap(R.id.tv_cover,cover);
   r.setOnClickPendingIntent(R.id.tv_cover,open(c));
  }
  r.setTextViewText(R.id.tv_title,title());
  r.setTextViewText(R.id.tv_reader,error.isEmpty()?(reader==24?"Khalifah Al Tunaiji":"Mahir el-Muaykili"):error);
  r.setOnClickPendingIntent(R.id.tv_title,open(c));r.setOnClickPendingIntent(R.id.tv_reader,open(c));
  r.setTextViewText(R.id.tv_clock,clock(pos)+" / "+(duration>0?clock(duration):"--:--"));
  r.setProgressBar(R.id.tv_time,Math.max(1,duration),pos,false);
  r.setTextViewText(R.id.tv_volume,volume+"%");
  r.setTextViewText(R.id.tv_play,playing?"Ⅱ":"▶");
  r.setContentDescription(R.id.tv_play,playing?"Duraklat":"Başlat");
  int[] ids={R.id.tv_verse,R.id.tv_surah,R.id.tv_sequence,R.id.tv_play,R.id.tv_stop,R.id.tv_back,R.id.tv_plus,R.id.tv_minus,R.id.tv_volume};
  String[] cmds={"verse","surah","sequence","play","stop","back","plus","minus","sound"};
  String[] names={"Ayet tekrarı","Sûre tekrarı","Sırayla devam"};
  for(int k=0;k<ids.length;k++){
   r.setOnClickPendingIntent(ids[k],intent(c,types[n],cmds[k]));
   if(k<3){
    boolean active=mode.equals(cmds[k]);
    r.setTextViewText(ids[k],(active?"✓ ":"")+names[k]);
    r.setInt(ids[k],"setBackgroundResource",active?R.drawable.tv_active:R.drawable.tv_idle);
    r.setTextColor(ids[k],active||n==1||n==3?Color.rgb(17,47,69):Color.WHITE);
   }
  }
  return r;
 }
 static void refresh(Context c){
  AppWidgetManager m=AppWidgetManager.getInstance(c);
  if(m==null)return;
  for(int n=0;n<5;n++){
   int[] ids=m.getAppWidgetIds(new ComponentName(c,types[n]));
   if(ids.length>0)m.updateAppWidget(ids,view(c,n));
  }
 }
}
