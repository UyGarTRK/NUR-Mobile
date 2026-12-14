package tr.com.nur.namaz;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="NurPrayerCard")
public class NurPrayerCardPlugin extends Plugin {
    @PluginMethod public void state(PluginCall call){JSObject out=new JSObject();out.put("enabled",NurPrayerCard.prefs(getContext()).getBoolean("enabled",true));out.put("style",NurPrayerCard.prefs(getContext()).getInt("style",SalatPrayerTheme.DEFAULT));out.put("permission",NurPrayerCard.allowed(getContext()));call.resolve(out);}
    @PluginMethod public void configure(PluginCall call){int style=call.getInt("style",SalatPrayerTheme.DEFAULT);if(style<1||style>6){call.reject("Geçersiz tasarım");return;}NurPrayerCard.prefs(getContext()).edit().putBoolean("enabled",Boolean.TRUE.equals(call.getBoolean("enabled",true))).putInt("style",style).apply();NurPrayerCard.refresh(getContext());state(call);}
    @PluginMethod public void sync(PluginCall call){JSObject data=call.getObject("data");if(data==null){call.reject("Vakit verisi eksik");return;}NurPrayerCard.prefs(getContext()).edit().putString("data",data.toString()).apply();NurPrayerCard.refresh(getContext());call.resolve();}
}
