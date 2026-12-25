package androidx.test.runner.lifecycle;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public interface ActivityLifecycleMonitor { void addLifecycleCallback(ActivityLifecycleCallback c); void removeLifecycleCallback(ActivityLifecycleCallback c); Collection getActivitiesInStage(Stage s); Stage getLifecycleStageOf(Activity a); }
