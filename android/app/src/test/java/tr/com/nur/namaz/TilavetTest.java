package tr.com.nur.namaz;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.Config;
import android.content.Context;
import android.widget.FrameLayout;
import static org.junit.Assert.*;
import static tr.com.nur.namaz.TilavetService.*;
@RunWith(RobolectricTestRunner.class)
@Config(sdk=34)
public class TilavetTest {
 @Test public void layoutsAndControls(){
  Context c=RuntimeEnvironment.getApplication();
  init(c);
  for(int k=0;k<5;k++)assertNotNull(TilavetWidget.view(c,k).apply(c,new FrameLayout(c)).findViewById(R.id.tv_play));
  for(int r:new int[]{24,102})for(int i=0;i<114;i++){reader=r;ch=i;assertTrue(times().length()>0);}
  dispatch(c,"select",0,0,1,24,false);
  assertEquals(5620,pos);
  dispatch(c,"verse",0,0,0,0,false);
  dispatch(c,"sequence",0,0,0,0,false);
  assertEquals("sequence",mode);
  dispatch(c,"volume",35,0,0,0,false);
  catalog=null;init(c);assertEquals(35,volume);assertEquals("sequence",mode);assertEquals(1,ay);
 }
}
