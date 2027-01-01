import SwiftUI

struct ContentView: View {
    @State private var reloadID = UUID()
    @State private var loadState: ArcadeLoadState = .loading

    var body: some View {
        ZStack {
            Color(red: 0.043, green: 0.059, blue: 0.102)
                .ignoresSafeArea()

            ArcadeWebView(reloadID: $reloadID, loadState: $loadState)

            if loadState == .loading {
                ProgressView()
                    .progressViewStyle(.circular)
                    .tint(.cyan)
                    .scaleEffect(1.4)
                    .allowsHitTesting(false)
            }

            if case .failed(let message) = loadState {
                VStack(spacing: 18) {
                    Text("🕹️")
                        .font(.system(size: 52))
                    Text(message)
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.white)
                        .padding(.horizontal, 24)
                    Button("Tentar novamente") {
                        loadState = .loading
                        reloadID = UUID()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.cyan)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(Color(red: 0.043, green: 0.059, blue: 0.102))
            }
        }
    }
}
