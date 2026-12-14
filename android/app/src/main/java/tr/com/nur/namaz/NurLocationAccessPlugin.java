package tr.com.nur.namaz;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.location.LocationManager;
import android.provider.Settings;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

@CapacitorPlugin(name="NurLocationAccess", permissions={
    @Permission(alias="location", strings={Manifest.permission.ACCESS_FINE_LOCATION}),
    @Permission(alias="coarseLocation", strings={Manifest.permission.ACCESS_COARSE_LOCATION})
})
public class NurLocationAccessPlugin extends Plugin {
    @PluginMethod
    public void servicesEnabled(PluginCall call) {
        LocationManager manager=(LocationManager)getContext().getSystemService(Context.LOCATION_SERVICE);
        boolean enabled=manager!=null && (manager.isProviderEnabled(LocationManager.GPS_PROVIDER) || manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER));
        JSObject result=new JSObject(); result.put("enabled",enabled); call.resolve(result);
    }
    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent intent = Boolean.TRUE.equals(call.getBoolean("app", false))
                ? new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null))
                : new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
            startActivityForResult(call, intent, "settingsClosed");
        }
        catch(Exception error){call.reject("Konum ayarları açılamadı",error);}
    }

    @ActivityCallback
    private void settingsClosed(PluginCall call, ActivityResult result) {
        if (call != null) call.resolve();
    }
}
