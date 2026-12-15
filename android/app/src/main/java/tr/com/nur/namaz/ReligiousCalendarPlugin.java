package tr.com.nur.namaz;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import java.util.Map;

@CapacitorPlugin(name="SalatCalendar")
public class ReligiousCalendarPlugin extends Plugin {
    @PluginMethod public void read(PluginCall call){
        try{
            JSONArray rows=new JSONArray();
            for(Map.Entry<String,?> e:ReligiousCalendarJob.store(getContext()).getAll().entrySet()){
                if(!e.getKey().matches("year[0-9]{4}"))continue;
                JSONArray year=new JSONArray((String)e.getValue());
                for(int i=0;i<year.length();i++)rows.put(year.getJSONArray(i));
            }
            JSObject result=new JSObject();result.put("rows",rows);call.resolve(result);
        }catch(Exception ex){call.reject("Takvim okunamadı",ex);}
    }
}
