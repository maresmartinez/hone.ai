class JobScraperService
  Result = Data.define(:success?, :text, :error)

  MAX_CONTENT_LENGTH = 15_000
  REQUEST_TIMEOUT = 10
  MAX_REDIRECTS = 3
  REMOVABLE_TAGS = %w[script style nav header footer aside].freeze

  def call(url)
    uri = validate_url(url)
    return error_result("Invalid URL") unless uri

    response = fetch(uri)
    return response if response.is_a?(Result)

    text = extract_text(response.body)
    return error_result("No content found on page") if text.blank?

    success_result(text.truncate(MAX_CONTENT_LENGTH, omission: ""))
  rescue Net::OpenTimeout, Net::ReadTimeout
    error_result("Request timed out")
  rescue HTTParty::Error, SocketError, Errno::ECONNREFUSED
    error_result("Failed to fetch URL")
  rescue Nokogiri::SyntaxError
    error_result("Failed to parse page content")
  end

  private

  def validate_url(url)
    uri = URI.parse(url.to_s.strip)
    return nil unless uri.is_a?(URI::HTTP) || uri.is_a?(URI::HTTPS)
    return nil if uri.host.blank?

    uri
  rescue URI::InvalidURIError
    nil
  end

  def fetch(uri)
    response = HTTParty.get(
      uri.to_s,
      timeout: REQUEST_TIMEOUT,
      follow_redirects: true,
      max_redirects: MAX_REDIRECTS
    )

    unless response.success?
      return error_result("Failed to fetch: HTTP #{response.code}")
    end

    response
  end

  def extract_text(html)
    doc = Nokogiri::HTML(html)

    REMOVABLE_TAGS.each { |tag| doc.css(tag).remove }

    content_node = doc.at_css("main") || doc.at_css("article") || doc.at_css("body")
    return "" unless content_node

    text = content_node.text
    text.gsub(/[[:space:]]+/, " ").strip
  end

  def success_result(text)
    Result.new("success?": true, text: text, error: nil)
  end

  def error_result(message)
    Result.new("success?": false, text: nil, error: message)
  end
end
