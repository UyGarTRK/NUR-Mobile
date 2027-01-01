package tr.com.nur.namaz;

import android.content.res.Configuration;
import android.content.res.Resources;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SalatLocale")
public class SalatLocalePlugin extends Plugin {
    @PluginMethod
    public void read(PluginCall call) {
        // System order, before Android reorders locales to match packaged resources.
        JSObject result = new JSObject();
        result.put("tags", Resources.getSystem().getConfiguration().getLocales().toLanguageTags());
        call.resolve(result);
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration config) {
        notifyListeners("localeChanged", new JSObject());
    }

    @Override
    protected void handleOnResume() {
        notifyListeners("localeChanged", new JSObject());
    }
}
