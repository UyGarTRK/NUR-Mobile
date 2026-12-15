package tr.com.nur.namaz;
import android.content.*;
import java.util.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.*;
import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@Config(sdk={28,34})
public class SeasonalIconTest {
    final Context c=RuntimeEnvironment.getApplication();
    void check(String date,String expected){
        Calendar now=new GregorianCalendar(2027,0,1);
        now.set(Integer.parseInt(date.substring(0,4)),Integer.parseInt(date.substring(5,7))-1,Integer.parseInt(date.substring(8)),0,0);
        assertEquals(date,expected,SeasonalIcon.select(c,now));
        SeasonalIcon.apply(c,expected);
        SeasonalIcon.apply(c,expected);
        Intent intent=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(c.getPackageName());
        java.util.List<android.content.pm.ResolveInfo> list=c.getPackageManager().queryIntentActivities(intent,0);
        assertEquals(date,1,list.size());
        assertEquals(date,"tr.com.nur.namaz.Salat"+expected,list.get(0).activityInfo.name);
        assertNotNull(list.get(0).activityInfo.loadIcon(c.getPackageManager()));
    }
    @Test public void transition(){
        check("2026-12-17","Default");check("2026-12-18","Friday");check("2026-12-19","Default");
        check("2027-01-22","Kandil");check("2027-01-23","Default");check("2027-03-05","Kandil");
        check("2027-03-09","Ramazan");check("2027-03-11","Ramazan");check("2027-03-12","Friday");
        check("2028-05-05","Kurban");check("2028-05-08","Kurban");check("2028-05-09","Default");
    }

    @Test public void calendar() throws Exception {
        assertEquals(1,ReligiousCalendarJob.links("<a href='icerik.php?icerik=186'>2029 Yılı Dini Günler</a><a href='https://bad.example/'>2036 Yılı Dini Günler</a>").size());
        StringBuilder html=new StringBuilder();
        for(String line:"01|RAMAZAN|1450|16|OCAK -2029||RAMAZAN BAŞLANGICI\n26/27|RAMAZAN|1450|10/11|ŞUBAT -2029||KADİR GECESİ\n29|RAMAZAN|1450|13|ŞUBAT-2029||RAMAZAN BAY. AREFESİ\n01|ŞEVVAL|1450|14|ŞUBAT-2029||RAMAZAN BAYRAMI 1. Gün\n02|ŞEVVAL|1450|15|ŞUBAT-2029||RAMAZAN BAYRAMI 2. Gün\n03|ŞEVVAL|1450|16|ŞUBAT-2029||RAMAZAN BAYRAMI 3. Gün\n09|ZİLHİCCE|1450|23|NİSAN-2029||KURBAN BAY. AREFESİ\n10|ZİLHİCCE|1450|24|NİSAN-2029||KURBAN BAYRAMI 1. Gün\n11|ZİLHİCCE|1450|25|NİSAN-2029||KURBAN BAYRAMI 2. Gün\n12|ZİLHİCCE|1450|26|NİSAN-2029||KURBAN BAYRAMI 3. Gün\n13|ZİLHİCCE|1450|27|NİSAN-2029||KURBAN BAYRAMI 4. Gün\n01|MUHARREM|1451|14|MAYIS-2029||HİCRİ YILBAŞI\n10|MUHARREM|1451|23|MAYIS -2029||AŞURE GÜNÜ\n11/12|REBİÜLEVVEL|1451|23/24|TEMMUZ-2029||MEVLİT KANDİLİ\n01|RECEB|1451|07|KASIM-2029||ÜÇ AYLARIN BAŞLANGICI\n02/03|RECEB|1451|08/09|KASIM -2029||REGAİB KANDİLİ\n26/27|RECEB|1451|02/03|ARALIK -2029||MİRAC KANDİLİ\n14/15|ŞABAN|1451|20/21|ARALIK -2029||BERAT KANDİLİ".split("\n")){
            html.append("<tr><td>").append(line.replace("|","</td><td>")).append("</td></tr>");
        }
        org.json.JSONArray dates=ReligiousCalendarJob.parse(2029,html.toString());
        assertEquals(18,dates.length());
        assertEquals("2029-02-10",dates.getJSONArray(1).getString(0));
        try{ReligiousCalendarJob.parse(2029,"<tr></tr>");fail();}catch(java.io.IOException expected){}
        SeasonalIcon.refresh(c);
        assertNotNull(c.getSystemService(android.app.job.JobScheduler.class).getPendingJob(412905));
        check("2035-12-03","Ramazan");
        check("2035-12-04","Default");
    }
}
