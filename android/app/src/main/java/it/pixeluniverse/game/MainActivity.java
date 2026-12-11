package it.pixeluniverse.game;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.DocumentsContract;
import android.database.Cursor;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.app.AlertDialog;
import android.webkit.JsResult;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.util.Collections;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Pixel Universe per Android: il gioco HTML in una WebView a schermo intero. */
public class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/assets/index.html";
    private static final int PICK_FILE = 41, PICK_TREE = 42;
    private WebView web;
    private ValueCallback<Uri[]> pendingChooser;

    // I salvataggi esportati dal gioco (link «download» con dati blob) arrivano qui e finiscono in Download.
    private static final String BRIDGE_JS =
        "(function(){if(window.__apkBridge)return;window.__apkBridge=1;" +
        "const send=(name,blob)=>{const r=new FileReader();r.onload=()=>{const s=String(r.result);AndroidGame.save(name||'pixel-universe.json',blob.type||'application/octet-stream',s.slice(s.indexOf(',')+1))};r.readAsDataURL(blob)};" +
        "const click=HTMLAnchorElement.prototype.click;" +
        "HTMLAnchorElement.prototype.click=function(){const h=this.href||'';if(this.hasAttribute('download')&&(h.startsWith('blob:')||h.startsWith('data:'))){fetch(h).then(x=>x.blob()).then(b=>send(this.getAttribute('download'),b)).catch(e=>console.error(e));return}return click.call(this)};" +
        "})();";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        setContentView(web);
        immersive();
        boostPerformance();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setTextZoom(100);
        // il gioco riconosce l'app dall'user agent, già prima che parta qualunque script
        s.setUserAgentString(s.getUserAgentString() + " PixelUniverseApp");
        // e il selettore di cartelle del browser (che nella WebView non apre nulla) viene tolto all'avvio di ogni pagina
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            try { WebViewCompat.addDocumentStartJavaScript(web, "window.__pixelApk=1;try{window.showDirectoryPicker=undefined;window.showOpenFilePicker=undefined;window.showSaveFilePicker=undefined}catch(e){}", Collections.singleton("https://appassets.androidplatform.net")); } catch (Exception ignored) { }
        }
        web.setBackgroundColor(0xFF000000);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript(BRIDGE_JS, null);
                view.evaluateJavascript("window.__androidGameMode=" + gameMode() + ";", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // finestre di conferma del gioco («Importare questa partita?») come dialoghi Android
            @Override
            public boolean onJsConfirm(WebView v, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setMessage(message)
                    .setPositiveButton("OK", (d, w) -> result.confirm())
                    .setNegativeButton("Annulla", (d, w) -> result.cancel())
                    .setOnCancelListener(d -> result.cancel()).show();
                return true;
            }
            @Override
            public boolean onJsAlert(WebView v, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setMessage(message)
                    .setPositiveButton("OK", (d, w) -> result.confirm())
                    .setOnCancelListener(d -> result.confirm()).show();
                return true;
            }
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (pendingChooser != null) pendingChooser.onReceiveValue(null);
                pendingChooser = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"*/*", "application/octet-stream"});
                try { startActivityForResult(i, PICK_FILE); }
                catch (Exception e) { pendingChooser = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidGame");
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START);
    }

    /** Priorità al gioco: thread grafico più prioritario, WebView «importante» per il sistema, schermo alla frequenza più alta. */
    private void boostPerformance() {
        try { android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_DISPLAY); } catch (Exception ignored) { }
        if (Build.VERSION.SDK_INT >= 26) {
            try { web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false); } catch (Exception ignored) { }
        }
        try {
            android.view.Display d = getWindowManager().getDefaultDisplay();
            android.view.Display.Mode best = null;
            for (android.view.Display.Mode m : d.getSupportedModes()) {
                android.view.Display.Mode cur = d.getMode();
                if (m.getPhysicalWidth() != cur.getPhysicalWidth() || m.getPhysicalHeight() != cur.getPhysicalHeight()) continue;
                if (best == null || m.getRefreshRate() > best.getRefreshRate()) best = m;
            }
            if (best != null) {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.preferredDisplayModeId = best.getModeId();
                getWindow().setAttributes(lp);
            }
        } catch (Exception ignored) { }
    }

    /** Modalità di gioco scelta nel telefono (Android 12+): 2 prestazioni, 3 risparmio. Il gioco la legge per partire più leggero. */
    private int gameMode() {
        if (Build.VERSION.SDK_INT >= 31) {
            try {
                android.app.GameManager gm = (android.app.GameManager) getSystemService(android.content.Context.GAME_SERVICE);
                if (gm != null) return gm.getGameMode();
            } catch (Exception ignored) { }
        }
        return 0;
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == PICK_FILE && pendingChooser != null) {
            Uri[] r = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            pendingChooser.onReceiveValue(r);
            pendingChooser = null;
            return;
        }
        if (requestCode == PICK_TREE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                Uri tree = data.getData();
                try { getContentResolver().takePersistableUriPermission(tree, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception ignored) { }
                prefs().edit().putString("tree", tree.toString()).apply();
            }
            web.evaluateJavascript("window.__apkFolderPicked&&window.__apkFolderPicked()", null);
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }
    private SharedPreferences prefs() { return getSharedPreferences("pixeluniverse", MODE_PRIVATE); }
    private Uri findChild(Uri tree, String docId, String name) {
        Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId);
        try (Cursor c = getContentResolver().query(kids, new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            if (c == null) return null;
            while (c.moveToNext()) if (name.equals(c.getString(1))) return DocumentsContract.buildDocumentUriUsingTree(tree, c.getString(0));
        } catch (Exception ignored) { }
        return null;
    }
    // elenca i salvataggi (.pus) nella cartella concessa e nelle sue sottocartelle (fino a 2 livelli)
    private void listInto(Uri tree, String docId, int depth, JSONArray out) {
        Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId);
        String[] cols = {DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_LAST_MODIFIED, DocumentsContract.Document.COLUMN_SIZE};
        try (Cursor c = getContentResolver().query(kids, cols, null, null, null)) {
            if (c == null) return;
            while (c.moveToNext()) {
                String id = c.getString(0), name = c.getString(1), mime = c.getString(2);
                if (DocumentsContract.Document.MIME_TYPE_DIR.equals(mime)) { if (depth < 2) listInto(tree, id, depth + 1, out); continue; }
                String low = name == null ? "" : name.toLowerCase();
                if (!(low.endsWith(".pus") || low.endsWith(".pus.bin") || (low.startsWith("pixeluniverse") && !low.endsWith(".apk")))) continue;
                JSONObject o = new JSONObject();
                o.put("name", name); o.put("uri", DocumentsContract.buildDocumentUriUsingTree(tree, id).toString());
                o.put("mod", c.getLong(3)); o.put("size", c.getLong(4));
                out.put(o);
            }
        } catch (Exception ignored) { }
    }

    // Indietro: chiude il menu aperto; se non c'è niente da chiudere, manda il gioco in secondo piano.
    @Override
    public void onBackPressed() {
        web.evaluateJavascript(
            "(function(){const o=document.getElementById('overlay');if(o&&o.classList.contains('show')){const b=document.getElementById('escOverlay');if(b){b.click();return 'closed'}}" +
            "const y=document.getElementById('yardX');if(y){y.click();return 'closed'}return 'none'})()",
            v -> { if (v == null || !v.contains("closed")) moveTaskToBack(true); });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); boostPerformance(); }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    private class Bridge {
        private boolean manualSlot(String key) {
            return key != null && key.matches("pu_(sandbox|piega|foresta|seme|figlio)_slot[1-4]");
        }
        private android.content.SharedPreferences slotPrefs(String key) {
            return getSharedPreferences(key, MODE_PRIVATE);
        }
        @JavascriptInterface
        public String readManualSlot(String key) {
            return manualSlot(key) ? slotPrefs(key).getString("save", null) : null;
        }
        @JavascriptInterface
        public boolean writeManualSlot(String key, String data) {
            if (!manualSlot(key)) return false;
            return slotPrefs(key).edit().putString("save", data).commit();
        }
        @JavascriptInterface
        public String manualSlotKeys() {
            JSONArray keys = new JSONArray();
            for (String mode : new String[]{"sandbox","piega","foresta","seme","figlio"}) {
                for (int i = 1; i <= 4; i++) {
                    String key = "pu_" + mode + "_slot" + i;
                    if (slotPrefs(key).contains("save")) keys.put(key);
                }
            }
            return keys.toString();
        }

        /** v6.57 · copia di sicurezza automatica: sovrascrive sempre lo stesso file (niente doppioni).
         *  Prima nella cartella scelta dal giocatore (resta leggibile anche dopo una reinstallazione, basta sceglierla di nuovo),
         *  altrimenti in Download/PixelUniverse. Restituisce dove ha scritto, o "" se non ci è riuscito. */
        @JavascriptInterface
        public String backup(String name, String base64) {
            byte[] data = Base64.decode(base64, Base64.DEFAULT);
            String t = prefs().getString("tree", null);
            if (t != null) {
                try {
                    Uri tree = Uri.parse(t);
                    String root = DocumentsContract.getTreeDocumentId(tree);
                    Uri doc = findChild(tree, root, name);
                    if (doc == null) doc = DocumentsContract.createDocument(getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(tree, root), "application/octet-stream", name);
                    if (doc != null) {
                        try (OutputStream os = getContentResolver().openOutputStream(doc, "wt")) { os.write(data); }
                        return "cartella:" + name;
                    }
                } catch (Exception ignored) { }
            }
            if (Build.VERSION.SDK_INT >= 29) {
                try {
                    String rel = Environment.DIRECTORY_DOWNLOADS + "/PixelUniverse/";
                    Uri coll = MediaStore.Downloads.EXTERNAL_CONTENT_URI, uri = null;
                    String saved = prefs().getString("bk:" + name, null);
                    if (saved != null) {
                        try (Cursor c = getContentResolver().query(Uri.parse(saved), new String[]{MediaStore.MediaColumns._ID}, null, null, null)) { if (c != null && c.moveToFirst()) uri = Uri.parse(saved); } catch (Exception ignored) { }
                    }
                    if (uri == null) {
                        try (Cursor c = getContentResolver().query(coll, new String[]{MediaStore.MediaColumns._ID},
                                MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?", new String[]{rel, name}, null)) {
                            if (c != null && c.moveToFirst()) uri = android.content.ContentUris.withAppendedId(coll, c.getLong(0));
                        } catch (Exception ignored) { }
                    }
                    if (uri == null) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
                        cv.put(MediaStore.Downloads.MIME_TYPE, "application/octet-stream");
                        cv.put(MediaStore.Downloads.RELATIVE_PATH, rel);
                        uri = getContentResolver().insert(coll, cv);
                    }
                    try (OutputStream os = getContentResolver().openOutputStream(uri, "wt")) { os.write(data); }
                    prefs().edit().putString("bk:" + name, uri.toString()).apply();
                    return "download:" + name;
                } catch (Exception ignored) { }
            }
            return "";
        }
        @JavascriptInterface
        public boolean hasFolder() { return prefs().getString("tree", null) != null; }
        @JavascriptInterface
        public void pickFolder() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                if (Build.VERSION.SDK_INT >= 26) {
                    try { i.putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Download/PixelUniverse")); } catch (Exception ignored) { }
                }
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                try { startActivityForResult(i, PICK_TREE); } catch (Exception e) { Toast.makeText(MainActivity.this, "Selettore di cartelle non disponibile", Toast.LENGTH_LONG).show(); }
            });
        }
        @JavascriptInterface
        public String listSaves() {
            JSONArray out = new JSONArray();
            String t = prefs().getString("tree", null);
            if (t == null) return "[]";
            try { Uri tree = Uri.parse(t); listInto(tree, DocumentsContract.getTreeDocumentId(tree), 0, out); } catch (Exception ignored) { }
            return out.toString();
        }
        @JavascriptInterface
        public String readSave(String uri) {
            try (InputStream in = getContentResolver().openInputStream(Uri.parse(uri)); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
                byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) bo.write(b, 0, n);
                return Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface
        public void save(String name, String mime, String base64) {
            byte[] data = Base64.decode(base64, Base64.DEFAULT);
            String where;
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                    cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/PixelUniverse");
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) { os.write(data); }
                    where = "Download/PixelUniverse/" + name;
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    File f = new File(dir, name);
                    try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                    where = f.getAbsolutePath();
                }
                final String msg = "Salvato in " + where;
                runOnUiThread(() -> Toast.makeText(MainActivity.this, msg, Toast.LENGTH_LONG).show());
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Salvataggio non riuscito: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }
    }
}
