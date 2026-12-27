package app.codesteps.learn;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Downloads a release APK and hands it to Android's installer. The file must match the checksum
 * published with the release, and Android itself refuses an update signed with a different key.
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String RELEASES = "https://github.com/YankeeRed/codesteps/releases/download/";
    private final AtomicBoolean busy = new AtomicBoolean(false);

    @PluginMethod
    public void info(PluginCall call) {
        call.resolve(new JSObject().put("build", BuildConfig.VERSION_CODE).put("updatable", !BuildConfig.DEBUG));
    }

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url", "");
        String sha256 = call.getString("sha256", "");
        if (!url.startsWith(RELEASES)) {
            call.reject("This update does not come from CodeSteps.");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Uri self = Uri.parse("package:" + getContext().getPackageName());
            getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, self));
            call.resolve(new JSObject().put("needsPermission", true));
            return;
        }
        if (!busy.compareAndSet(false, true)) {
            call.reject("The update is already downloading.");
            return;
        }
        new Thread(() -> {
            try {
                File apk = download(url, sha256);
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent open = new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(open);
                call.resolve(new JSObject().put("needsPermission", false));
            } catch (ChecksumException e) {
                call.reject("The download was damaged. Try again.");
            } catch (Exception e) {
                call.reject("The download failed. Check your connection and try again.", e);
            } finally {
                busy.set(false);
            }
        }).start();
    }

    private static class ChecksumException extends Exception {}

    private File download(String url, String sha256) throws Exception {
        File dir = new File(getContext().getCacheDir(), "updates");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No room for the update");
        File apk = new File(dir, "codesteps.apk");
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        HttpURLConnection http = (HttpURLConnection) new URL(url).openConnection();
        http.setConnectTimeout(15000);
        http.setReadTimeout(30000);
        try {
            if (http.getResponseCode() != 200) throw new IOException("HTTP " + http.getResponseCode());
            try (InputStream in = http.getInputStream(); FileOutputStream out = new FileOutputStream(apk)) {
                byte[] buffer = new byte[64 * 1024];
                long bytes = 0;
                long told = 0;
                int n;
                while ((n = in.read(buffer)) > 0) {
                    out.write(buffer, 0, n);
                    digest.update(buffer, 0, n);
                    bytes += n;
                    if (bytes - told > 256 * 1024) {
                        told = bytes;
                        notifyListeners("progress", new JSObject().put("bytes", bytes));
                    }
                }
            }
        } finally {
            http.disconnect();
        }
        StringBuilder hex = new StringBuilder();
        for (byte b : digest.digest()) hex.append(String.format("%02x", b));
        if (!hex.toString().equals(sha256)) {
            apk.delete();
            throw new ChecksumException();
        }
        return apk;
    }
}
