export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
        <h1 className="text-6xl font-bold text-center mb-8 text-primary-600">
          AgriConnect Africa
        </h1>
        <p className="text-xl text-center text-gray-600 mb-12">
          Pan-African Agricultural Marketplace and Digital Extension Platform
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="p-6 border border-gray-200 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-primary-700">🌾 Marketplace</h2>
            <p className="text-gray-600">
              Connect farmers directly with buyers across Africa
            </p>
          </div>
          <div className="p-6 border border-gray-200 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-primary-700">🤖 AI Assistant</h2>
            <p className="text-gray-600">
              Get farming advice in your local language
            </p>
          </div>
          <div className="p-6 border border-gray-200 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-primary-700">📱 Mobile-First</h2>
            <p className="text-gray-600">
              Works offline and on low-bandwidth connections
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
