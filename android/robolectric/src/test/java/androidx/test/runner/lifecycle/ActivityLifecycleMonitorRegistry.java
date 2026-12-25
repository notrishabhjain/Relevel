package androidx.test.runner.lifecycle;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public class ActivityLifecycleMonitorRegistry { static ActivityLifecycleMonitor m; public static ActivityLifecycleMonitor getInstance(){return m;} public static void registerInstance(ActivityLifecycleMonitor x){m=x;} }
