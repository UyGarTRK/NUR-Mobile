package tr.com.nur.namaz;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.content.Intent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import org.json.*;
@CapacitorPlugin(name="NurWidgets")
public class NurWidgetsPlugin extends Plugin {
 @PluginMethod public void snapshot(PluginCall call){try{JSObject data=call.getObject("data");if(data==null||data.toString().length()>100000){call.reject("Widget verisi geçersiz");return;}JSObject prayers=call.getObject("prayers");JSArray verses=call.getArray("verses");if(prayers!=null&&prayers.toString().length()<300000)NurWidgetProvider.prefs(getContext()).edit().putString("prayers",prayers.toString()).apply();if(verses!=null&&verses.length()<=100&&verses.toString().length()<50000)NurWidgetProvider.prefs(getContext()).edit().putString("verses",verses.toString()).apply();NurWidgetProvider.sync(getContext(),data);call.resolve();}catch(Exception e){call.reject("Widget yenilenemedi",e);}}
 @PluginMethod public void pending(PluginCall call){JSObject out=new JSObject();out.put("entries",NurWidgetProvider.pending(getContext(),call.getString("owner","guest")));call.resolve(out);}
 @PluginMethod public void acknowledge(PluginCall call){JSArray ids=call.getArray("entries");if(ids!=null)NurWidgetProvider.ack(getContext(),ids);call.resolve();}
 @PluginMethod public void route(PluginCall call){getActivity().runOnUiThread(()->{Intent i=getActivity().getIntent();String route=i.getStringExtra("nur_widget_route");i.removeExtra("nur_widget_route");JSObject out=new JSObject();out.put("route",route==null?"":route);out.put("verse",NurWidgetProvider.daily(getContext()));call.resolve(out);});}
 @PluginMethod public void pin(PluginCall call){int kind=call.getInt("kind",-1);if(kind<0||kind>=NurWidgetProvider.TYPES.length){call.reject("Widget bulunamadı");return;}AppWidgetManager manager=AppWidgetManager.getInstance(getContext());JSObject out=new JSObject();boolean supported=android.os.Build.VERSION.SDK_INT>=26&&manager.isRequestPinAppWidgetSupported();out.put("supported",supported);if(supported)manager.requestPinAppWidget(new ComponentName(getContext(),NurWidgetProvider.TYPES[kind]),null,null);call.resolve(out);}
}
