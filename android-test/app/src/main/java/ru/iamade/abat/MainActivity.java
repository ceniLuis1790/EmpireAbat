package ru.iamade.abat;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;

import java.io.InputStream;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + APP_HOST + "/assets/book/index.html";
    private static final String PREFS = "abat_reader";
    private static final String KEY_PAGE = "last_page";
    private static final int TOTAL_PAGES = 152;

    private WebView webView;
    private FrameLayout root;
    private FrameLayout loadingOverlay;
    private TextView pagePill;
    private SharedPreferences prefs;
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override
    @SuppressLint({"SetJavaScriptEnabled", "ObsoleteSdkInt"})
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        createNotificationChannel();

        try {
            root = new FrameLayout(this);
            root.setBackgroundColor(Color.rgb(15, 23, 32));
            setContentView(root);

            webView = new WebView(this);
            webView.setBackgroundColor(Color.rgb(15, 23, 32));
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
            webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);

            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setAllowFileAccessFromFileURLs(false);
            settings.setAllowUniversalAccessFromFileURLs(false);
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setSupportZoom(false);
            settings.setLoadWithOverviewMode(true);
            settings.setUseWideViewPort(true);
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) settings.setSafeBrowsingEnabled(true);

            webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
            webView.setWebChromeClient(new WebChromeClient());
            webView.setWebViewClient(new LocalBookClient());
            root.addView(webView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

            addNativeControls();
            addLoadingOverlay();
            enterImmersiveMode();
            webView.loadUrl(START_URL);
        } catch (Throwable t) {
            showFatalError("Ошибка запуска АБАТ\n" + t.getClass().getSimpleName() + "\n" + String.valueOf(t.getMessage()));
        }
    }

    private void addNativeControls() {
        TextView prev = makeArrow("‹");
        TextView next = makeArrow("›");
        pagePill = new TextView(this);
        pagePill.setTextColor(Color.WHITE);
        pagePill.setTextSize(12f);
        pagePill.setGravity(Gravity.CENTER);
        pagePill.setText(String.format(Locale.getDefault(), "%d / %d", getSavedPage(), TOTAL_PAGES));
        pagePill.setPadding(dp(12), dp(5), dp(12), dp(5));
        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setColor(0x990F1720);
        pillBg.setCornerRadius(dp(16));
        pagePill.setBackground(pillBg);
        pagePill.setAlpha(0.86f);

        FrameLayout.LayoutParams lpPrev = new FrameLayout.LayoutParams(dp(46), dp(58), Gravity.START | Gravity.CENTER_VERTICAL);
        lpPrev.leftMargin = dp(8);
        FrameLayout.LayoutParams lpNext = new FrameLayout.LayoutParams(dp(46), dp(58), Gravity.END | Gravity.CENTER_VERTICAL);
        lpNext.rightMargin = dp(8);
        FrameLayout.LayoutParams lpPill = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(30), Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        lpPill.topMargin = dp(10);

        root.addView(prev, lpPrev);
        root.addView(next, lpNext);
        root.addView(pagePill, lpPill);

        prev.setOnClickListener(v -> runBookJs("if(typeof previousPageFun==='function'){previousPageFun();}"));
        next.setOnClickListener(v -> runBookJs("if(typeof nextPageFun==='function'){nextPageFun();}"));

        webView.setOnTouchListener((v, event) -> {
            if (event.getActionMasked() == MotionEvent.ACTION_DOWN) enterImmersiveMode();
            return false;
        });
    }

    private TextView makeArrow(String symbol) {
        TextView v = new TextView(this);
        v.setText(symbol);
        v.setTextColor(Color.WHITE);
        v.setTextSize(34f);
        v.setGravity(Gravity.CENTER);
        v.setAlpha(0.72f);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0xA617202B);
        bg.setCornerRadius(dp(23));
        v.setBackground(bg);
        v.setElevation(dp(3));
        return v;
    }

    private void addLoadingOverlay() {
        loadingOverlay = new FrameLayout(this);
        loadingOverlay.setBackgroundColor(Color.rgb(142, 201, 244));
        root.addView(loadingOverlay, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.app_icon);
        icon.setScaleType(ImageView.ScaleType.CENTER_INSIDE);
        FrameLayout.LayoutParams iconLp = new FrameLayout.LayoutParams(dp(210), dp(210), Gravity.CENTER);
        iconLp.bottomMargin = dp(26);
        loadingOverlay.addView(icon, iconLp);

        TextView title = new TextView(this);
        title.setText("АБАТ");
        title.setTextColor(Color.WHITE);
        title.setTextSize(26f);
        title.setGravity(Gravity.CENTER);
        title.setShadowLayer(6f, 0f, 2f, 0x55000000);
        FrameLayout.LayoutParams titleLp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(52), Gravity.CENTER_HORIZONTAL | Gravity.CENTER_VERTICAL);
        titleLp.topMargin = dp(190);
        loadingOverlay.addView(title, titleLp);
    }

    private void hideLoadingOverlay() {
        if (loadingOverlay == null) return;
        loadingOverlay.animate().alpha(0f).setDuration(260).withEndAction(() -> {
            if (loadingOverlay != null && loadingOverlay.getParent() == root) root.removeView(loadingOverlay);
            loadingOverlay = null;
        }).start();
    }

    private final class LocalBookClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return localAssetResponse(request.getUrl());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            return uri == null || !APP_HOST.equalsIgnoreCase(uri.getHost());
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            if (url != null && url.contains("/assets/book/mobile/index.html")) {
                injectNativeBridge();
                handler.postDelayed(MainActivity.this::hideLoadingOverlay, 450);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            super.onReceivedError(view, request, error);
            if (request != null && request.isForMainFrame()) {
                String desc = error == null ? "Неизвестная ошибка WebView" : String.valueOf(error.getDescription());
                showFatalError("Не удалось открыть учебник\n" + desc);
            }
        }
    }

    private WebResourceResponse localAssetResponse(Uri uri) {
        try {
            if (uri == null || !"https".equalsIgnoreCase(uri.getScheme()) || !APP_HOST.equalsIgnoreCase(uri.getHost())) return null;
            String path = uri.getPath();
            if (path == null || !path.startsWith("/assets/")) return null;
            String assetPath = path.substring("/assets/".length());
            if (assetPath.contains("..")) return null;
            InputStream input = getAssets().open(assetPath);
            String mime = mimeType(assetPath);
            String encoding = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("xml") ? "UTF-8" : null;
            return new WebResourceResponse(mime, encoding, input);
        } catch (Throwable ignored) {
            return null;
        }
    }

    private String mimeType(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html") || p.endsWith(".htm")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".xml")) return "application/xml";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".webm")) return "video/webm";
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    private void injectNativeBridge() {
        int savedPage = getSavedPage();
        String js = "(function(){" +
            "try{if(window.bookConfig){bookConfig.restorePageVisible=false;}}catch(e){}" +
            "var saved=" + savedPage + ";" +
            "function page(){try{var p=BookInfo.getCurrentPages();if(p&&p.length)return parseInt(p[0],10)||1;}catch(e){}" +
            "try{return parseInt(localStorage.getItem('historyPageIndex')||'1',10)||1;}catch(e){return 1;}}" +
            "function restore(){try{if(saved>1&&typeof gotoPageFun==='function'){gotoPageFun(saved);}}catch(e){}}" +
            "setTimeout(restore,800);" +
            "if(!window.__abatNativeTimer){window.__abatNativeTimer=setInterval(function(){try{AndroidBridge.saveProgress(page());}catch(e){}},650);}" +
            "})();";
        runBookJs(js);
    }

    private void runBookJs(String js) {
        if (webView == null) return;
        try { webView.evaluateJavascript(js, null); } catch (Throwable ignored) {}
    }

    private int getSavedPage() {
        return Math.max(1, Math.min(TOTAL_PAGES, prefs == null ? 1 : prefs.getInt(KEY_PAGE, 1)));
    }

    private final class AndroidBridge {
        @JavascriptInterface
        public int getSavedPage() {
            return MainActivity.this.getSavedPage();
        }

        @JavascriptInterface
        public void saveProgress(int page) {
            final int safe = Math.max(1, Math.min(TOTAL_PAGES, page));
            prefs.edit().putInt(KEY_PAGE, safe).apply();
            runOnUiThread(() -> {
                if (pagePill != null) pagePill.setText(String.format(Locale.getDefault(), "%d / %d", safe, TOTAL_PAGES));
            });
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                NotificationChannel channel = new NotificationChannel("abat_study", "АБАТ — учебник", NotificationManager.IMPORTANCE_DEFAULT);
                channel.setDescription("Напоминания и сообщения учебника АБАТ");
                nm.createNotificationChannel(channel);
            }
        }
    }

    private void enterImmersiveMode() {
        try {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            );
        } catch (Throwable ignored) {}
    }

    private void showFatalError(String message) {
        TextView error = new TextView(this);
        error.setText(message);
        error.setTextColor(Color.WHITE);
        error.setBackgroundColor(Color.rgb(15, 23, 32));
        error.setTextSize(17f);
        error.setGravity(Gravity.CENTER);
        error.setPadding(dp(24), dp(24), dp(24), dp(24));
        error.setTextIsSelectable(true);
        setContentView(error);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onResume() {
        super.onResume();
        enterImmersiveMode();
        if (webView != null) try { webView.onResume(); } catch (Throwable ignored) {}
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterImmersiveMode();
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript("(function(){try{var p=BookInfo.getCurrentPages();return p&&p.length?parseInt(p[0],10):1;}catch(e){return 1;}})()", value -> {
            try {
                int p = Integer.parseInt(value == null ? "1" : value.replace("\"", ""));
                if (p > 1) runBookJs("if(typeof previousPageFun==='function'){previousPageFun();}");
                else MainActivity.super.onBackPressed();
            } catch (Throwable t) {
                MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (webView != null) {
            try {
                webView.stopLoading();
                webView.removeJavascriptInterface("AndroidBridge");
                webView.setWebChromeClient(null);
                webView.setWebViewClient(null);
                webView.destroy();
            } catch (Throwable ignored) {}
            webView = null;
        }
        super.onDestroy();
    }
}
