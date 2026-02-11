require "rails_helper"

RSpec.describe JobScraperService do
  subject(:service) { described_class.new }

  let(:url) { "https://example.com/jobs/senior-engineer" }

  def stub_request_with(body:, status: 200)
    stub_request(:get, url).to_return(status: status, body: body, headers: { "Content-Type" => "text/html" })
  end

  describe "#call" do
    it "extracts text from a simple HTML page" do
      html = <<~HTML
        <html><body><h1>Software Engineer</h1><p>We are looking for a talented engineer.</p></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.success?).to be true
      expect(result.text).to include("Software Engineer")
      expect(result.text).to include("We are looking for a talented engineer.")
    end

    it "prefers <main> content over full body" do
      html = <<~HTML
        <html><body><div>Sidebar stuff</div><main><h1>Job Title</h1><p>Main content here.</p></main></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.text).to include("Main content here.")
      expect(result.text).not_to include("Sidebar stuff")
    end

    it "prefers <article> content over full body" do
      html = <<~HTML
        <html><body><div>Other stuff</div><article><h1>Job Title</h1><p>Article content here.</p></article></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.text).to include("Article content here.")
      expect(result.text).not_to include("Other stuff")
    end

    it "removes script and style tags" do
      html = <<~HTML
        <html><body><script>alert('xss')</script><style>.red{color:red}</style><p>Clean content.</p></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.text).to eq("Clean content.")
      expect(result.text).not_to include("alert")
      expect(result.text).not_to include("color:red")
    end

    it "removes nav, header, footer, aside tags" do
      html = <<~HTML
        <html><body>
          <nav>Navigation</nav>
          <header>Header</header>
          <p>Real content.</p>
          <footer>Footer</footer>
          <aside>Sidebar</aside>
        </body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.text).to eq("Real content.")
      expect(result.text).not_to include("Navigation")
      expect(result.text).not_to include("Header")
      expect(result.text).not_to include("Footer")
      expect(result.text).not_to include("Sidebar")
    end

    it "collapses whitespace" do
      html = <<~HTML
        <html><body><p>  Lots   of    spaces
          and
          newlines  </p></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.text).to eq("Lots of spaces and newlines")
    end

    it "truncates content over 15,000 characters" do
      long_text = "A" * 20_000
      html = "<html><body><p>#{long_text}</p></body></html>"
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.success?).to be true
      expect(result.text.length).to eq(15_000)
    end

    it "returns error for invalid URL format" do
      result = service.call("not-a-url")

      expect(result.success?).to be false
      expect(result.error).to eq("Invalid URL")
    end

    it "returns error for HTTP 404" do
      stub_request_with(body: "Not Found", status: 404)

      result = service.call(url)

      expect(result.success?).to be false
      expect(result.error).to eq("Failed to fetch: HTTP 404")
    end

    it "returns error for HTTP 500" do
      stub_request_with(body: "Server Error", status: 500)

      result = service.call(url)

      expect(result.success?).to be false
      expect(result.error).to eq("Failed to fetch: HTTP 500")
    end

    it "returns error for timeout" do
      stub_request(:get, url).to_timeout

      result = service.call(url)

      expect(result.success?).to be false
      expect(result.error).to eq("Request timed out")
    end

    it "returns error for empty content after cleaning" do
      html = <<~HTML
        <html><body><script>only scripts</script><style>only styles</style></body></html>
      HTML
      stub_request_with(body: html)

      result = service.call(url)

      expect(result.success?).to be false
      expect(result.error).to eq("No content found on page")
    end
  end
end
