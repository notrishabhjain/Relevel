package androidx.test.espresso;
import android.app.*; import android.content.Intent; import android.os.Bundle; import java.util.*;
public class IdlingRegistry { static final IdlingRegistry I=new IdlingRegistry(); public static IdlingRegistry getInstance(){return I;} public Collection getLoopers(){return new ArrayList();} public Collection getResources(){return new ArrayList();} }
