package androidx.test.runner.intent;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public interface IntentStubber { Instrumentation.ActivityResult getActivityResultForIntent(Intent i); }
