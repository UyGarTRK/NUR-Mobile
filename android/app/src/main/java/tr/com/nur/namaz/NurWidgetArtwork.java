package tr.com.nur.namaz;

import android.content.Context;
import android.graphics.*;
import org.json.*;

/** Reference artwork is decorative only. Personal data is drawn from the live snapshot. */
final class NurWidgetArtwork {
    static final int[][] CROPS={{87,169,935,446},{86,521,939,790},{133,857,463,1160},{556,857,890,1161},{89,1229,932,1496}};
    static final int NAVY=Color.rgb(10,36,52),CREAM=Color.rgb(255,248,232),GOLD=Color.rgb(237,196,105);
    private static Bitmap atlas;
    static synchronized Bitmap atlas(Context c){if(atlas==null)atlas=BitmapFactory.decodeResource(c.getResources(),R.drawable.nur_widget_artwork);return atlas;}
    static Bitmap draw(Context context,int kind,JSONObject data,NurWidgetProvider.PrayerState prayer,JSONObject verse,long count,long now,int width,int height){
        int[] r=CROPS[kind];float w=r[2]-r[0],h=r[3]-r[1];
        Bitmap output=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);Canvas canvas=new Canvas(output);canvas.scale(width/w,height/h);
        Path clip=new Path();clip.addRoundRect(new RectF(0,0,w,h),kind==2||kind==3?32:38,kind==2||kind==3?32:38,Path.Direction.CW);canvas.clipPath(clip);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);canvas.drawBitmap(atlas(context),new Rect(r[0],r[1],r[2],r[3]),new RectF(0,0,w,h),p);
        if(kind==0){
            text(canvas,prayer.location,250,50,350,26,CREAM,false,false,false);
            text(canvas,prayer.next==null?"Sıradaki Vakit":prayer.next.optString("label"),42,166,259,68,CREAM,true,false,false);
            text(canvas,prayer.next==null?"—":prayer.next.optString("time"),336,166,234,68,CREAM,true,false,false);
            if(prayer.next==null)text(canvas,"Güncel vakitler için Salât’ı açın",44,211,470,25,CREAM,false,false,false);
            float progress=0;long previous=0;if(prayer.today!=null)for(int i=0;i<6;i++){long at=prayer.today.optJSONObject(i).optLong("at");if(at<=now)previous=Math.max(previous,at);}
            if(previous>0&&prayer.nextAt>previous)progress=Math.max(0,Math.min(1,(float)(now-previous)/(prayer.nextAt-previous)));
            p.setColor(0x554f748a);canvas.drawRoundRect(new RectF(45,231,485,247),8,8,p);p.setColor(GOLD);if(progress>0)canvas.drawRoundRect(new RectF(45,231,45+440*progress,247),8,8,p);
        }else if(kind==1){
            String[] labels={"İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"};float[] xs={25,167,303,438,575,708};float[] widths={132,127,126,129,124,125};
            for(int i=0;i<6;i++){JSONObject t=prayer.today==null?null:prayer.today.optJSONObject(i);boolean active=t!=null&&t.optLong("at")==prayer.nextAt;
                if(active){p.setColor(NAVY);canvas.drawRoundRect(new RectF(xs[i]+1,131,xs[i]+widths[i]-1,236),14,14,p);}
                int color=active?GOLD:NAVY;text(canvas,labels[i],xs[i]+widths[i]/2,170,widths[i]-12,28,color,true,false,true);text(canvas,t==null?"—":t.optString("time"),xs[i]+widths[i]/2,215,widths[i]-10,35,color,true,false,true);
            }
        }else if(kind==2){
            // The reference's invitation remains the default; sourced daily excerpts open in the reader.
            String value=verse.optString("text","Oku, düşün, hayatına taşı");
            lines(canvas,value,165,177,272,24,NAVY,true,2);
        }else if(kind==3){
            JSONObject selection=NurWidgetProvider.selection(data);text(canvas,NurWidgetProvider.str(selection,"title","Zikirmatik"),178,102,275,36,CREAM,true,true,true);
            long target=selection==null?0:selection.optLong("target");text(canvas,count+(target>0?" / "+target:""),188,165,240,58,CREAM,true,true,true);
        }else{
            JSONObject m=data.optJSONObject("mushaf"),q=data.optJSONObject("bookmark");
            text(canvas,"Mushaf",183,141,169,34,NAVY,true,false,false);text(canvas,"Mealle Oku",560,141,196,34,NAVY,true,false,false);
            text(canvas,m==null?"Okumaya başla":"Sayfa "+m.optInt("page"),183,179,169,25,NAVY,false,false,false);
            text(canvas,q==null?"Okumaya başla":q.optString("surahName")+" · "+(q.optInt("ayahIndex")+1)+". ayet",560,179,196,25,NAVY,false,false,false);
        }
        return output;
    }
    static void text(Canvas c,String value,float x,float baseline,float max,float size,int color,boolean serif,boolean italic,boolean center){
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);p.setColor(color);p.setTypeface(Typeface.create(serif?"serif":"sans-serif",italic?Typeface.BOLD_ITALIC:serif?Typeface.BOLD:Typeface.NORMAL));p.setTextSize(size);
        float measured=p.measureText(value);if(measured>max)p.setTextSize(Math.max(size*.58f,size*max/measured));
        while(p.measureText(value)>max&&value.length()>2)value=value.substring(0,value.length()-2)+"…";
        p.setTextAlign(center?Paint.Align.CENTER:Paint.Align.LEFT);c.drawText(value,x,baseline,p);
    }
    static void lines(Canvas c,String value,float center,float baseline,float max,float size,int color,boolean italic,int limit){
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);p.setTypeface(Typeface.create("serif",Typeface.ITALIC));p.setTextSize(size);p.setColor(color);p.setTextAlign(Paint.Align.CENTER);
        String[] words=value.split("\\s+");int at=0;for(int row=0;row<limit&&at<words.length;row++){String line=words[at++];while(at<words.length&&p.measureText(line+" "+words[at])<=max)line+=" "+words[at++];if(row==limit-1&&at<words.length){while(p.measureText(line+"…")>max&&line.length()>1)line=line.substring(0,line.length()-1);line+="…";}c.drawText(line,center,baseline+row*29,p);}
    }
}
