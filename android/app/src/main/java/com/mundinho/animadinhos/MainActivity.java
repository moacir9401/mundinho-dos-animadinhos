package com.mundinho.animadinhos;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Contêiner do Mundinho dos Animadinhos.
 *
 * O HTML único fica em `assets/index.html` e é aberto por file://. Todo o
 * conteúdo (JS, CSS, imagens e fontes) está dentro desse arquivo, então o app
 * funciona sem servidor e sem permissão de internet.
 */
public class MainActivity extends Activity {
    private static final String START_URL = "file:///android_asset/index.html";
    private static final String TTS_INTERFACE = "MundinhoNativeTTS";

    private WebView webView;
    private TtsBridge ttsBridge;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FFF8E7"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(view -> true);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            settings.setForceDark(WebSettings.FORCE_DARK_OFF);
        }

        ttsBridge = new TtsBridge(getApplicationContext(), webView);
        webView.addJavascriptInterface(ttsBridge, TTS_INTERFACE);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!"file".equals(url.getScheme())) return true;
                String path = url.getPath();
                return path == null || !path.startsWith("/android_asset/");
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        // A navegação do app usa hash (#/cores, #/pais...). No início,
        // voltar fecha o app; nas outras telas, volta uma tela.
        webView.evaluateJavascript(
                "(function(){var h=location.hash;return (h===''||h==='#'||h==='#/')?'ROOT':'INNER';})()",
                value -> {
                    if (webView == null) return;
                    if (value == null || value.contains("ROOT")) {
                        finish();
                    } else if (webView.canGoBack()) {
                        webView.goBack();
                    } else {
                        webView.evaluateJavascript("location.hash = '#/'", null);
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (ttsBridge != null) {
            ttsBridge.shutdown();
            ttsBridge = null;
        }
        if (webView != null) {
            webView.removeJavascriptInterface(TTS_INTERFACE);
            webView.setWebViewClient(null);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
