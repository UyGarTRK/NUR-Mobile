package tr.com.nur.namaz;

import android.app.ActivityManager;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.media.Ringtone;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NurNotificationAccess")
public class NurNotificationAccessPlugin extends Plugin {
    private Ringtone preview;
    private MediaPlayer bundledPreview;

    static AudioAttributes notificationAudio() {
        return new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    }

    static int soundResource(Context context, String file) {
        if (!file.matches("nur_(ezan_oncesi|ezan_vakti|bildirim_sesi)_[0-9]+[.]mp3")) return 0;
        return context.getResources().getIdentifier(file.substring(0, file.length()-4), "raw", context.getPackageName());
    }

    @PluginMethod public void sermonAlerts(PluginCall call) {
        try {
            String channel=call.getString("channel","");
            boolean enabled=call.getBoolean("enabled",false);
            if(enabled&&!channel.startsWith("nur-v3-general-")){call.reject("Geçersiz kanal");return;}
            SermonJob.configure(getContext(),enabled,channel,call.getString("seen",""));
            JSObject result=new JSObject();
            if(enabled&&call.hasOption("date"))result.put("handled",SermonJob.publish(getContext(),call.getString("date",""),call.getString("summary","")));
            call.resolve(result);
        } catch(Exception ex){call.reject("Hutbe bildirimi ayarlanamadı",ex);}
    }

    private void stopPreview() {
        if (bundledPreview != null) bundledPreview.release();
        bundledPreview = null;
        if (preview != null) preview.stop();
        preview = null;
    }

    @Override protected void handleOnPause() {
        stopPreview();
        super.handleOnPause();
    }

    @PluginMethod public void previewSound(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                stopPreview();
                if (Boolean.TRUE.equals(call.getBoolean("play", false))) {
                    String file = call.getString("nativeFile", "");
                    if (!file.isEmpty()) {
                        int id = soundResource(getContext(), file);
                        if (id == 0) { call.reject("Ses bulunamadı"); return; }
                        bundledPreview = MediaPlayer.create(getContext(), id, notificationAudio(), AudioManager.AUDIO_SESSION_ID_GENERATE);
                        if (bundledPreview == null) { call.reject("Ses açılamadı"); return; }
                        bundledPreview.setOnCompletionListener(player -> {
                            if (player == bundledPreview) stopPreview();
                        });
                        bundledPreview.setOnErrorListener((player, what, extra) -> {
                            if (player == bundledPreview) stopPreview();
                            return true;
                        });
                        bundledPreview.start();
                        call.resolve();
                        return;
                    }
                    preview = RingtoneManager.getRingtone(getContext(), Settings.System.DEFAULT_NOTIFICATION_URI);
                    if (preview == null) { call.reject("Ses bulunamadı"); return; }
                    preview.setAudioAttributes(notificationAudio());
                    if (Build.VERSION.SDK_INT >= 28) preview.setLooping(false);
                    preview.play();
                }
                call.resolve();
            } catch (RuntimeException e) { stopPreview(); call.reject("Ses oynatılamadı", e); }
        });
    }

    @PluginMethod public void state(PluginCall call) {
        Context context = getContext();
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PowerManager power = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        ActivityManager activity = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
        JSObject result = new JSObject();
        result.put("notifications", NotificationManagerCompat.from(context).areNotificationsEnabled());
        result.put("exact", Build.VERSION.SDK_INT < 31 || alarms.canScheduleExactAlarms());
        result.put("batteryUnrestricted", power.isIgnoringBatteryOptimizations(context.getPackageName()));
        result.put("backgroundRestricted", Build.VERSION.SDK_INT >= 28 && activity.isBackgroundRestricted());
        result.put("doNotDisturb", manager.getCurrentInterruptionFilter() != NotificationManager.INTERRUPTION_FILTER_ALL);
        JSArray channels = new JSArray();
        if (Build.VERSION.SDK_INT >= 26) for (NotificationChannel channel : manager.getNotificationChannels()) {
            if (!channel.getId().startsWith("nur-v3-")) continue;
            JSObject item = new JSObject(); item.put("id", channel.getId());
            item.put("blocked", channel.getImportance() == NotificationManager.IMPORTANCE_NONE);
            item.put("silent", channel.getSound() == null); channels.put(item);
        }
        result.put("channels", channels);
        android.content.SharedPreferences health = context.getSharedPreferences("nur_alarm_health", Context.MODE_PRIVATE);
        for (String key : new String[]{"lastDeliveredAt", "lastDroppedAt", "lastBlockedAt"}) result.put(key, health.getLong(key, 0));
        call.resolve(result);
    }

    @PluginMethod public void openSettings(PluginCall call) {
        String kind = call.getString("kind", "notifications");
        Intent intent;
        if ("battery".equals(kind)) {
            // Open the system list; no automatic exemption or new exemption permission.
            intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        } else if (Build.VERSION.SDK_INT >= 26) {
            intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + getContext().getPackageName()));
        }
        try { getActivity().startActivity(intent); call.resolve(); }
        catch (Exception error) { call.reject("Telefon ayarları açılamadı.", error); }
    }
}
