package tr.com.nur.namaz;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import com.capacitorjs.plugins.localnotifications.NotificationChannelManager;
import com.getcapacitor.JSObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@Config(sdk=34)
public class NotificationSoundTest {
    @Test public void previewMatchesScheduledChannels() {
        Context context = RuntimeEnvironment.getApplication();
        NotificationChannelManager channels = new NotificationChannelManager(context);
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        AudioAttributes preview = NurNotificationAccessPlugin.notificationAudio();
        assertEquals(AudioManager.STREAM_NOTIFICATION, preview.getVolumeControlStream());
        for (String file : new String[]{"nur_ezan_oncesi_1.mp3", "nur_ezan_vakti_1.mp3", "nur_bildirim_sesi_4.mp3"}) {
            assertTrue(NurNotificationAccessPlugin.soundResource(context,file) != 0);
            JSObject config = new JSObject();
            config.put("id",file);
            config.put("name",file);
            config.put("sound",file);
            channels.createChannel(config);
            NotificationChannel channel = manager.getNotificationChannel(file);
            assertEquals(file.replace(".mp3",""), channel.getSound().getLastPathSegment());
            assertEquals(AudioAttributes.USAGE_NOTIFICATION, channel.getAudioAttributes().getUsage());
            assertEquals(preview.getUsage(), channel.getAudioAttributes().getUsage());
        }
        assertEquals(0,NurNotificationAccessPlugin.soundResource(context,"nur_intro.mp4"));
    }
}
