package com.codeaudit.dojo;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

    private static final String APP_URL = "https://daxiongdi6886.github.io/code-audit-dojo/";
    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.setStatusBarColor(Color.parseColor("#F8FAFC"));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        // 联网优先拉取 GitHub Pages 最新题库，断网自动回退本地缓存
        if (isNetworkAvailable()) {
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        } else {
            settings.setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
        }

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("https://daxiongdi6886.github.io/code-audit-dojo")) {
                    return false;
                }
                return false;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    String fallbackHtml = "<!DOCTYPE html><html lang='zh-CN'><head><meta charset='UTF-8'/>"
                            + "<meta name='viewport' content='width=device-width,initial-scale=1.0'/>"
                            + "<style>body{font-family:sans-serif;background:#f8fafc;color:#0f172a;display:flex;"
                            + "align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;}"
                            + ".box{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:28px 22px;max-width:340px;}"
                            + "h2{margin:0 0 10px;font-size:18px;}p{margin:0 0 18px;font-size:14px;color:#64748b;line-height:1.6;}"
                            + "button{background:#2563eb;color:#fff;border:none;border-radius:10px;padding:10px 20px;font-size:14px;}</style>"
                            + "</head><body><div class='box'><h2>暂时连不上题库</h2>"
                            + "<p>首次打开需要联网加载一次题库，加载成功后即可离线刷题。请检查网络后点击重试。</p>"
                            + "<button onclick=\"location.href='" + APP_URL + "'\">重新加载</button></div></body></html>";
                    view.loadDataWithBaseURL(null, fallbackHtml, "text/html", "UTF-8", null);
                }
            }
        });

        webView.loadUrl(APP_URL);
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return true;
        NetworkInfo info = cm.getActiveNetworkInfo();
        return info != null && info.isConnected();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
