package tr.com.nur.namaz;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import static tr.com.nur.namaz.TilavetService.*;

@CapacitorPlugin(name="SalatTilavet")
public class TilavetPlugin extends Plugin {
 @PluginMethod public void command(PluginCall c){getActivity().runOnUiThread(()->{
  dispatch(getContext(),c.getString("action",""),c.getInt("value",0),c.getInt("ch",0),c.getInt("ay",0),c.getInt("reader",102),c.getBoolean("run",false));
  state(c);
 });}
 @PluginMethod public void state(PluginCall c){getActivity().runOnUiThread(()->{
  init(getContext());JSObject o=new JSObject();
  o.put("ch",ch);o.put("ay",ay);o.put("pos",pos);o.put("duration",duration);o.put("volume",volume);
  o.put("mode",mode);o.put("playing",playing);o.put("reader",reader);o.put("error",error);c.resolve(o);
 });}
 @PluginMethod public void pin(PluginCall c){
  int n=c.getInt("index",-1);
  AppWidgetManager m=AppWidgetManager.getInstance(getContext());
  boolean ok=n>=0&&n<5&&android.os.Build.VERSION.SDK_INT>=26&&m.isRequestPinAppWidgetSupported()&&m.requestPinAppWidget(new ComponentName(getContext(),TilavetWidget.types[n]),null,null);
  JSObject o=new JSObject();o.put("ok",ok);c.resolve(o);
 }
}
