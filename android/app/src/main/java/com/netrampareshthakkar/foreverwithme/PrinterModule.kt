package com.foreverwithus

import android.content.Context
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ViewManager

/** Shows the phone's print screen for a page stored in this app. */
class PrinterModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  // Kept until printing is over: the page is drawn again for every change there.
  private var page: WebView? = null

  override fun getName() = "Printer"

  @ReactMethod
  fun print(url: String, name: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val activity = reactApplicationContext.currentActivity
      if (activity == null || page != null) {
        promise.reject("print", "The print screen can't be opened now")
        return@runOnUiThread
      }
      val view = WebView(activity)
      page = view
      view.settings.allowFileAccess = true // the page and its photos
      view.settings.javaScriptEnabled = false
      view.settings.blockNetworkLoads = true
      view.webViewClient =
          object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, request: WebResourceRequest) = true

            override fun onPageFinished(v: WebView, finished: String) {
              v.webViewClient = WebViewClient() // only once
              try {
                val pages = UntilClosed(v.createPrintDocumentAdapter(name)) {
                  page = null
                  v.destroy()
                  promise.resolve(null)
                }
                val paper =
                    PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .build()
                (activity.getSystemService(Context.PRINT_SERVICE) as PrintManager)
                    .print(name, pages, paper)
              } catch (e: Exception) {
                page = null
                v.destroy()
                promise.reject("print", e)
              }
            }
          }
      view.loadUrl(url)
    }
  }
}

/** The page's own adapter, which also tells us when the print screen closes. */
private class UntilClosed(
    private val inner: PrintDocumentAdapter,
    private val onClosed: () -> Unit,
) : PrintDocumentAdapter() {
  override fun onStart() = inner.onStart()

  override fun onLayout(
      old: PrintAttributes?,
      new: PrintAttributes,
      cancel: CancellationSignal?,
      callback: LayoutResultCallback,
      extras: Bundle?,
  ) = inner.onLayout(old, new, cancel, callback, extras)

  override fun onWrite(
      pages: Array<out PageRange>,
      to: ParcelFileDescriptor,
      cancel: CancellationSignal?,
      callback: WriteResultCallback,
  ) = inner.onWrite(pages, to, cancel, callback)

  override fun onFinish() {
    inner.onFinish()
    onClosed()
  }
}

class PrinterPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
      listOf(PrinterModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
      emptyList()
}
