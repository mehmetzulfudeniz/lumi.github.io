package com.lumivexsoft.webview

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.view.Gravity

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var errorPanel: LinearLayout
    private lateinit var root: FrameLayout
    private val home = "https://lumivexsoft.com/"
    private val hosts = setOf("lumivexsoft.com", "www.lumivexsoft.com")
    private var failed = false
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.statusBarColor = Color.rgb(7,23,39)
        window.navigationBarColor = Color.rgb(7,23,39)
        volumeControlStream = android.media.AudioManager.STREAM_MUSIC
        root = FrameLayout(this)
        web = WebView(this)
        web.setBackgroundColor(Color.rgb(7,23,39))
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setSupportMultipleWindows(false)
            javaScriptCanOpenWindowsAutomatically = false
        }
        web.webChromeClient = WebChromeClient()
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme == "https" && uri.host in hosts) return false
                if (uri.scheme in listOf("https", "http", "mailto", "tel")) {
                    try { startActivity(Intent(Intent.ACTION_VIEW, uri)) } catch (_: Exception) {}
                }
                return true
            }
            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                if (request.isForMainFrame) showError()
            }
            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                failed = false
                errorPanel.visibility = View.GONE
                web.visibility = View.VISIBLE
            }
            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: android.webkit.WebResourceResponse) {
                if (request.isForMainFrame) showError()
            }
        }
        root.addView(web, FrameLayout.LayoutParams(-1,-1))
        errorPanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(32,32,32,32)
            setBackgroundColor(Color.rgb(7,23,39))
            addView(TextView(this@MainActivity).apply {
                text = "Lumivex Labs\nBağlantı kurulamadı."
                setTextColor(Color.WHITE)
                textSize = 18f
                gravity = Gravity.CENTER
            })
            addView(Button(this@MainActivity).apply {
                text = "Tekrar dene"
                setOnClickListener {
                    errorPanel.visibility = View.GONE
                    web.visibility = View.VISIBLE
                    web.loadUrl(home)
                }
            })
            visibility = View.GONE
        }
        root.addView(errorPanel, FrameLayout.LayoutParams(-1,-1))
        setContentView(root)
        web.loadUrl(home)
    }
    private fun showError() {
        failed = true
        web.visibility = View.INVISIBLE
        errorPanel.visibility = View.VISIBLE
    }
    override fun onPause() {
        web.evaluateJavascript("document.querySelectorAll('video,audio').forEach(v=>v.pause())", null)
        web.onPause()
        super.onPause()
    }
    override fun onResume() { super.onResume(); web.onResume() }
    @Deprecated("Legacy back navigation")
    override fun onBackPressed() {
        if (!failed && web.canGoBack()) web.goBack() else super.onBackPressed()
    }
    override fun onDestroy() {
        web.stopLoading()
        root.removeView(web)
        web.destroy()
        super.onDestroy()
    }
}
