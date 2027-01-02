# frozen_string_literal: true

module ChromeResetWithoutWildcardOrigin
  def reset!
    origin = chrome_reset_origin
    super
  rescue Selenium::WebDriver::Error::InvalidArgumentError => error
    raise unless error.message.include?('* is not a valid URL')

    if origin
      execute_cdp('Storage.clearDataForOrigin', origin: origin, storageTypes: storage_types_to_clear)
    else
      execute_cdp('Network.clearBrowserCookies')
    end
  end

  private

  def chrome_reset_origin
    return unless @browser

    origin = Addressable::URI.parse(current_url)&.origin
    origin if origin&.start_with?('http')
  rescue StandardError
    nil
  end
end

Capybara::Selenium::Driver::ChromeDriver.prepend(ChromeResetWithoutWildcardOrigin)
