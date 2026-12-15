package tr.com.nur.namaz;

import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

final class SalatPrayerTheme {
    static final int DEFAULT=4;
    private static final int[] TOP={219,619,1017};
    private static final int[] BASE={0xff00432b,0xfffff4df,0xff30123d};
    private static final int[] EDGE={0xff002d20,0xfffffbef,0xff1c0b32};
    private static final int GOLD=0xffefbf64, NAVY=0xff102947, IVORY=0xfffff9e9;
    private static Bitmap atlas;
    private static final Typeface FACE=Typeface.create("serif",Typeface.BOLD);

    private static void label(Canvas c, Paint p,String s,float center,float baseline,float max,float size,int color){
        p.setTypeface(FACE);p.setTextAlign(Paint.Align.CENTER);p.setColor(color);p.setTextSize(size);
        float width=p.measureText(s);
        if(width>max)p.setTextSize(size*max/width);
        c.drawText(s,center,baseline,p);
    }

    // Only take decoration from the artwork. Every time and label is drawn from the live plan.
    static synchronized Bitmap draw(Context ctx,int style,JSONArray rows,String name,String time,long at,boolean tomorrow){
        int i=style-DEFAULT,y=TOP[i],ink=i==1?NAVY:IVORY,accent=i==1?NAVY:GOLD;
        if(atlas==null)atlas=BitmapFactory.decodeResource(ctx.getResources(),R.drawable.salat_prayer_themes);
        Bitmap bitmap=Bitmap.createBitmap(900,282,Bitmap.Config.ARGB_8888);
        Canvas c=new Canvas(bitmap);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        Path clip=new Path();clip.addRoundRect(new RectF(1,1,899,281),32,32,Path.Direction.CW);c.clipPath(clip);
        p.setShader(new LinearGradient(0,0,900,282,BASE[i],EDGE[i],Shader.TileMode.CLAMP));
        c.drawPaint(p);p.setShader(null);
        int offset=i==2? -6:0;
        c.drawBitmap(atlas,new Rect(23,y+3,241,y+163+offset),new Rect(0,0,177,150),p);
        c.drawBitmap(atlas,new Rect(883,y+3,1166,y+161+offset),new Rect(702,0,900,151),p);
        p.setColor(GOLD);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(4);
        c.drawRoundRect(3,3,897,279,31,31,p);
        p.setStyle(Paint.Style.FILL);p.setStrokeWidth(2);
        c.drawLine(19,161,881,161,p);c.drawLine(477,28,477,138,p);
        c.save();c.rotate(45,450,161);c.drawRect(443,154,457,168,p);c.restore();
        label(c,p,at==0?"Bugünün vakitleri":tomorrow?"Yarın · Sıradaki vakit":"Sıradaki vakit",322,50,288,34,accent);
        label(c,p,at==0?"Tamamlandı":name+" "+time,322,126,294,57,ink);
        if(at>0)label(c,p,"Kalan süre",594,50,206,34,accent);
        else label(c,p,"—",594,118,180,50,ink);
        for(int n=0;n<6;n++){
            JSONObject row=rows.optJSONObject(n);
            boolean next=at>0&&row.optLong("at")==at;
            int x=85+n*146;
            if(n>0){p.setColor(GOLD);c.drawLine(x-73,187,x-73,255,p);}
            if(next){p.setColor(accent);c.drawRoundRect(x-68,171,x+68,269,16,16,p);}
            int color=next?(i==1?GOLD:NAVY):ink;
            label(c,p,row.optString("label"),x,209,129,32,color);
            label(c,p,row.optString("time"),x,254,129,41,color);
        }
        return bitmap;
    }

    // The collapsed notification gets only 48dp. Lay out the same six times independently.
    private static synchronized Bitmap compact(Context ctx,int style,JSONArray rows,String name,String time,long at,boolean tomorrow){
        int i=style-DEFAULT,y=TOP[i],ink=i==1?NAVY:IVORY,accent=i==1?NAVY:GOLD;
        if(atlas==null)atlas=BitmapFactory.decodeResource(ctx.getResources(),R.drawable.salat_prayer_themes);
        Bitmap bitmap=Bitmap.createBitmap(900,168,Bitmap.Config.ARGB_8888);
        Canvas c=new Canvas(bitmap);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        Path clip=new Path();clip.addRoundRect(new RectF(1,1,899,167),25,25,Path.Direction.CW);c.clipPath(clip);
        p.setShader(new LinearGradient(0,0,900,168,BASE[i],EDGE[i],Shader.TileMode.CLAMP));
        c.drawPaint(p);p.setShader(null);
        int offset=i==2?-6:0;
        c.drawBitmap(atlas,new Rect(23,y+3,241,y+163+offset),new Rect(0,0,94,69),p);
        c.drawBitmap(atlas,new Rect(885,y+3,1166,y+161+offset),new Rect(748,0,900,70),p);
        p.setColor(GOLD);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(4);
        c.drawRoundRect(3,3,897,165,24,24,p);
        p.setStyle(Paint.Style.FILL);p.setStrokeWidth(2);
        c.drawLine(12,72,888,72,p);c.drawLine(455,12,455,60,p);
        label(c,p,at==0?"Vakitler tamamlandı":(tomorrow?"Yarın ":"")+name+" "+time,270,52,350,47,ink);
        if(at==0)label(c,p,"—",592,50,160,45,ink);
        for(int n=0;n<6;n++){
            JSONObject row=rows.optJSONObject(n);
            boolean next=at>0&&row.optLong("at")==at;
            int x=85+n*146;
            if(n>0){p.setColor(GOLD);c.drawLine(x-73,84,x-73,153,p);}
            if(next){p.setColor(accent);c.drawRoundRect(x-69,77,x+69,160,12,12,p);}
            int color=next?(i==1?GOLD:NAVY):ink;
            label(c,p,row.optString("label"),x,111,132,35,color);
            label(c,p,row.optString("time"),x,151,132,40,color);
        }
        return bitmap;
    }

    static RemoteViews view(Context ctx,int style,JSONArray rows,String name,String time,long at,long now,String description){
        return view(ctx,style,rows,name,time,at,now,description,false);
    }

    static RemoteViews view(Context ctx,int style,JSONArray rows,String name,String time,long at,long now,String description,boolean small){
        RemoteViews v=new RemoteViews(ctx.getPackageName(),small?R.layout.salat_prayer_compact:R.layout.salat_prayer_theme);
        boolean tomorrow=!NurPrayerCard.day(at).equals(NurPrayerCard.day(now));
        long base=SystemClock.elapsedRealtime()+Math.max(0L,at-now);
        v.setImageViewBitmap(R.id.theme_art,small?compact(ctx,style,rows,name,time,at,tomorrow):draw(ctx,style,rows,name,time,at,tomorrow));
        v.setContentDescription(R.id.theme_art,description);
        v.setViewVisibility(R.id.card_countdown,at>0?View.VISIBLE:View.GONE);
        if(at>0){
            v.setTextColor(R.id.card_countdown,style==5?NAVY:IVORY);
            v.setBoolean(R.id.card_countdown,"setCountDown",true);
            v.setChronometer(R.id.card_countdown,base,null,true);
        }
        return v;
    }
}

