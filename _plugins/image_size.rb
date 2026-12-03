# Liquid filter: {{ "/assets/images/foo.webp" | image_size }} → width="1600" height="900"
# Reads the pixel size from the file header (JPEG, PNG, GIF, WebP) so <img> tags carry
# their intrinsic size. That reserves layout space before a lazy image loads, which keeps
# the page from shifting and lets Safari Reader see below-the-fold images as real content
# instead of zero-height boxes. Returns "" for remote URLs or unknown files.
module MeddleImageSize
  CACHE = {}

  def self.dimensions(path)
    CACHE.fetch(path) { CACHE[path] = read(path) }
  end

  def self.read(path)
    File.open(path, "rb") do |f|
      head = f.read(30) || ""
      if head.start_with?("\x89PNG".b)
        head[16, 8].unpack("NN")
      elsif head.start_with?("GIF8")
        head[6, 4].unpack("vv")
      elsif head[0, 4] == "RIFF" && head[8, 4] == "WEBP"
        webp(head)
      elsif head.start_with?("\xFF\xD8".b)
        jpeg(f)
      end
    end
  rescue StandardError
    nil
  end

  def self.webp(head)
    case head[12, 4]
    when "VP8 " then w, h = head[26, 4].unpack("vv"); [w & 0x3fff, h & 0x3fff]
    when "VP8L"
      b = head[21, 4].unpack("C4")
      [1 + (((b[1] & 0x3f) << 8) | b[0]), 1 + (((b[3] & 0xf) << 10) | (b[2] << 2) | ((b[1] & 0xc0) >> 6))]
    when "VP8X"
      w = head[24, 3].unpack("C3"); h = head[27, 3].unpack("C3")
      [1 + (w[0] | w[1] << 8 | w[2] << 16), 1 + (h[0] | h[1] << 8 | h[2] << 16)]
    end
  end

  def self.jpeg(f)
    f.seek(2)
    loop do
      marker = f.read(2) or return nil
      return nil unless marker.getbyte(0) == 0xFF
      code = marker.getbyte(1)
      len = f.read(2).unpack1("n")
      if (0xC0..0xCF).cover?(code) && ![0xC4, 0xC8, 0xCC].include?(code)
        h, w = f.read(5).unpack("xnn")
        return [w, h]
      end
      f.seek(len - 2, IO::SEEK_CUR)
    end
  end

  module Filter
    def image_size(src)
      return "" unless src.is_a?(String) && src.start_with?("/")
      site = @context.registers[:site]
      path = File.join(site.source, src.split(/[?#]/).first)
      return "" unless File.file?(path)
      w, h = MeddleImageSize.dimensions(path)
      w && h ? %(width="#{w}" height="#{h}") : ""
    end
  end
end

Liquid::Template.register_filter(MeddleImageSize::Filter)
