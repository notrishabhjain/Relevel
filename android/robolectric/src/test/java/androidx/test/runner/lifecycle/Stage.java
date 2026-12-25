package androidx.test.runner.lifecycle;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public enum Stage { PRE_ON_CREATE, CREATED, STARTED, RESUMED, PAUSED, STOPPED, RESTARTED, DESTROYED }
