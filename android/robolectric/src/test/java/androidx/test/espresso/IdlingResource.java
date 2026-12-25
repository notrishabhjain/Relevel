package androidx.test.espresso;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public interface IdlingResource { String getName(); boolean isIdleNow(); void registerIdleTransitionCallback(ResourceCallback c); interface ResourceCallback { void onTransitionToIdle(); } }
