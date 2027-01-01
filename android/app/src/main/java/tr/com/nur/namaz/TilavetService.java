package tr.com.nur.namaz;

import android.app.*;
import android.content.*;
import android.media.*;
import android.os.*;
import androidx.core.app.NotificationCompat;
import org.json.*;
import java.io.*;
import java.util.Locale;

// Commands from Capacitor, notifications and widgets are serialized on the main thread.
public class TilavetService extends Service {
 static TilavetService live;
 static JSONObject catalog;
 static SharedPreferences prefs;
 static int ch,ay,reader,pos,duration,volume,lastVolume=80;
 static String mode="",error="";
 static boolean playing;
 static void init(Context c){
  if(catalog!=null)return;
  try(InputStream in=c.getResources().openRawResource(R.raw.tilavet_catalog)){
   ByteArrayOutputStream out=new ByteArrayOutputStream();
   byte[] buf=new byte[8192];int n;
   while((n=in.read(buf))!=-1)out.write(buf,0,n);
   catalog=new JSONObject(out.toString("UTF-8"));
  }catch(Exception e){throw new IllegalStateException(e);}
  prefs=c.getSharedPreferences("tilavet",0);
  ch=prefs.getInt("ch",0);ay=prefs.getInt("ay",0);reader=prefs.getInt("reader",102);
  mode=prefs.getString("mode","");volume=prefs.getInt("volume",80);
  pos=prefs.getInt("pos",0);duration=prefs.getInt("duration",0);
 }
 static JSONArray times(){return catalog.optJSONObject("times").optJSONArray(""+reader).optJSONArray(ch);}
 static int at(int a){return (int)Math.round(times().optDouble(a,0)*1000);}
 static String title(){return catalog.optJSONArray("names").optString(ch)+" · "+(ay+1)+"/"+times().length();}
 static void update(Context c){
  prefs.edit().putInt("ch",ch).putInt("ay",ay).putInt("reader",reader).putInt("volume",volume)
   .putString("mode",mode).putInt("pos",pos).putInt("duration",duration).apply();
  TilavetWidget.refresh(c);
 }
 static void move(int ms){
  pos=Math.max(0,duration>0?Math.min(duration-1,ms):ms);
  ay=0;while(ay+1<times().length()&&at(ay+1)<=pos)ay++;
  if(live!=null&&live.ready)live.seek();
 }
 static void dispatch(Context c,String action,int value,int chapter,int verse,int voice,boolean run){
  init(c);
  switch(action){
   case "verse":case "surah":case "sequence":mode=action.equals(mode)?"":action;break;
   case "sound":case "volume":case "plus":case "minus":
    if(volume>0)lastVolume=volume;
    volume=Math.max(0,Math.min(100,action.equals("sound")?(volume>0?0:lastVolume):action.equals("plus")?volume+10:action.equals("minus")?volume-10:value));
    if(live!=null)live.gain();break;
   case "seek":move(value);break;
   case "back":move(at(ay));break;
   case "select":
    if(chapter<0||chapter>=114||(voice!=24&&voice!=102))return;
    if(live!=null)live.release();
    reader=voice;ch=chapter;duration=0;ay=Math.max(0,Math.min(times().length()-1,verse));pos=at(ay);error="";
    if(run)startAudio(c);else if(live!=null)live.finishAudio();break;
   case "stop":pos=ay=0;
   case "pause":if(live!=null)live.finishAudio();playing=false;break;
   case "play":if(playing){if(live!=null)live.finishAudio();playing=false;}else startAudio(c);break;
   default:return;
  }
  update(c);
 }
 static void startAudio(Context c){
  playing=true;error="";
  Intent i=new Intent(c,TilavetService.class);
  try{if(Build.VERSION.SDK_INT>=26)c.startForegroundService(i);else c.startService(i);}
  catch(RuntimeException e){playing=false;error="Tilaveti uygulamadan başlatın.";}
 }
 MediaPlayer player;
 boolean ready,seeking;
 Handler handler=new Handler(Looper.getMainLooper());
 AudioManager audio;
 AudioManager.OnAudioFocusChangeListener listener=f->{if(f<0&&live==this)finishAudio();};
 void gain(){if(player!=null&&ready)player.setVolume(volume/100f,volume/100f);}
 void seek(){
  seeking=true;
  if(Build.VERSION.SDK_INT>=26)player.seekTo(pos,MediaPlayer.SEEK_CLOSEST);else player.seekTo(pos);
 }
 void release(){
  handler.removeCallbacksAndMessages(null);
  ready=seeking=false;
  if(player!=null){MediaPlayer old=player;player=null;old.release();}
 }
 void finishAudio(){
  release();playing=false;
  if(audio!=null)audio.abandonAudioFocus(listener);
  stopForeground(true);stopSelf();update(this);
 }
 void fail(){error="Ses açılamadı. Bağlantıyı kontrol edip tekrar deneyin.";finishAudio();}
 int ticks;
 Runnable tick=new Runnable(){public void run(){
  if(!ready)return;
  if(!seeking){
   int p=player.getCurrentPosition(),before=ay;
   if(mode.equals("verse")&&ay+1<times().length()&&p>=at(ay+1)){pos=at(ay);seek();}
   else {pos=p;while(ay+1<times().length()&&p>=at(ay+1))ay++;}
   if(before!=ay||++ticks%40==0)update(TilavetService.this);
  }
  handler.postDelayed(this,120);
 }};
 void load(){
  release();
  try{
   MediaPlayer m=player=new MediaPlayer();
   m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
   m.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
   m.setOnErrorListener((p,a,b)->{if(p==player)fail();return true;});
   m.setOnSeekCompleteListener(p->{if(p==player){seeking=false;if(!p.isPlaying())p.start();}});
   m.setOnPreparedListener(p->{
    if(p!=player)return;
    ready=true;duration=p.getDuration();gain();
    if(pos>=duration)pos=at(ay);
    if(pos>0)seek();else p.start();
    handler.post(tick);update(this);
   });
   m.setOnCompletionListener(p->{
    if(p!=player)return;
    if(mode.equals("verse")){pos=at(ay);seek();}
    else if(mode.equals("surah")){ay=pos=0;seek();}
    else if(mode.equals("sequence")&&ch<113){ch++;ay=pos=duration=0;load();}
    else {ay=pos=0;finishAudio();}
    update(this);
   });
   m.setDataSource(reader==24&&ch==0?"https://download.quranicaudio.com/qdc/khalifah_taniji/murattal/1.mp3":
    "https://cdn.mp3quran.net/audio/"+(reader==24?"khalifa-tunaiji":"maher-muaiqly")+"/r1/"+String.format(Locale.US,"%03d.mp3",ch+1));
   m.prepareAsync();
  }catch(Exception e){fail();}
 }
 public int onStartCommand(Intent i,int flags,int id){
  live=this;
  if(Build.VERSION.SDK_INT>=26)getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("tilavet","Tilavet",NotificationManager.IMPORTANCE_LOW));
  PendingIntent pause=TilavetWidget.intent(this,TilavetWidget.Cream.class,"pause");
  startForeground(76432,new NotificationCompat.Builder(this,"tilavet").setSmallIcon(R.drawable.ic_stat_nur)
   .setContentTitle("Salât · Tilavet").setContentIntent(TilavetWidget.open(this)).setOngoing(true)
   .addAction(R.drawable.ic_stat_nur,"Duraklat",pause).build());
  init(this);if(!playing){finishAudio();return START_NOT_STICKY;}
  audio=getSystemService(AudioManager.class);
  if(audio.requestAudioFocus(listener,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED)load();else fail();
  return START_NOT_STICKY;
 }
 public IBinder onBind(Intent i){return null;}
 public void onDestroy(){release();if(audio!=null)audio.abandonAudioFocus(listener);if(live==this){live=null;playing=false;update(this);}super.onDestroy();}
}
