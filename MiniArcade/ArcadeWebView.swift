import SwiftUI
import UIKit
import WebKit

enum ArcadeLoadState: Equatable {
    case loading
    case ready
    case failed(String)
}

struct ArcadeWebView: UIViewRepresentable {
    @Binding var reloadID: UUID
    @Binding var loadState: ArcadeLoadState

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.websiteDataStore = .default()

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.backgroundColor = .clear
        webView.isOpaque = false
        webView.scrollView.backgroundColor = .clear
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        context.coordinator.loadHome(reloadID: reloadID, in: webView)
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        context.coordinator.parent = self
        guard context.coordinator.lastReloadID != reloadID else { return }
        context.coordinator.loadHome(reloadID: reloadID, in: webView)
    }

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var parent: ArcadeWebView
        var lastReloadID: UUID?
        private var allowedRootURL: URL?

        init(_ parent: ArcadeWebView) {
            self.parent = parent
        }

        func loadHome(reloadID: UUID, in webView: WKWebView) {
            lastReloadID = reloadID
            parent.loadState = .loading

            guard let indexURL = Bundle.main.url(forResource: "index", withExtension: "html") else {
                allowedRootURL = nil
                parent.loadState = .failed("Os jogos não foram encontrados na aplicação. Reinstala a Mini-Arcade.")
                return
            }

            let rootURL = indexURL.deletingLastPathComponent().standardizedFileURL
            allowedRootURL = rootURL
            webView.stopLoading()
            webView.loadFileURL(indexURL, allowingReadAccessTo: rootURL)
        }

        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
            parent.loadState = .loading
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            parent.loadState = .ready
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            showError(error)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            showError(error)
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.allow)
                return
            }

            if url.isFileURL {
                guard let rootURL = allowedRootURL, isWithinRoot(url, rootURL: rootURL) else {
                    decisionHandler(.cancel)
                    parent.loadState = .failed("Este recurso não está disponível na aplicação.")
                    return
                }
                decisionHandler(.allow)
                return
            }

            if let scheme = url.scheme, scheme == "http" || scheme == "https" {
                decisionHandler(.cancel)
                UIApplication.shared.open(url)
                return
            }

            decisionHandler(.allow)
        }

        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if let url = navigationAction.request.url, let scheme = url.scheme, scheme == "http" || scheme == "https" {
                UIApplication.shared.open(url)
            }
            return nil
        }

        private func isWithinRoot(_ url: URL, rootURL: URL) -> Bool {
            let path = url.standardizedFileURL.path
            let rootPath = rootURL.standardizedFileURL.path
            return path == rootPath || path.hasPrefix(rootPath + "/")
        }

        private func showError(_ error: Error) {
            let nsError = error as NSError
            guard nsError.domain != NSURLErrorDomain || nsError.code != NSURLErrorCancelled else { return }
            parent.loadState = .failed("Não foi possível abrir os jogos. Tenta novamente.")
        }
    }
}
