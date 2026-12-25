package androidx.test.platform.app;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public class InstrumentationRegistry { static Instrumentation i; static Bundle b=new Bundle(); public static Instrumentation getInstrumentation(){return i;} public static void registerInstance(Instrumentation x, Bundle y){i=x;b=y;} public static Bundle getArguments(){return b;} }
