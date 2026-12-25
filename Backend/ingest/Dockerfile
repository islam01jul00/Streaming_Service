FROM debian:bookworm-slim

# Install dependencies for build and wget
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpcre2-dev \
    libssl-dev \
    zlib1g-dev \
    wget \
    ca-certificates \
    git \
    curl \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Download and install static FFmpeg binaries
RUN wget https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz && \
    tar -xJf ffmpeg-release-amd64-static.tar.xz && \
    cp ffmpeg-*-amd64-static/ffmpeg /usr/local/bin/ && \
    cp ffmpeg-*-amd64-static/ffprobe /usr/local/bin/ && \
    rm -rf ffmpeg-release-amd64-static.tar.xz ffmpeg-*-amd64-static

# Set working directory
WORKDIR /tmp

# Download and extract Nginx
ENV NGINX_VERSION=1.22.1
RUN wget http://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz && \
    tar zxf nginx-${NGINX_VERSION}.tar.gz && \
    rm nginx-${NGINX_VERSION}.tar.gz

# Download RTMP module
RUN git clone https://github.com/arut/nginx-rtmp-module.git

# Compile Nginx with RTMP module
WORKDIR /tmp/nginx-${NGINX_VERSION}
RUN ./configure \
    --prefix=/usr/local/nginx \
    --with-http_ssl_module \
    --with-http_v2_module \
    --with-http_flv_module \
    --with-http_mp4_module \
    --add-module=/tmp/nginx-rtmp-module \
    && make \
    && make install

# Clean up
RUN rm -rf /tmp/nginx-${NGINX_VERSION} /tmp/nginx-rtmp-module

# Forward logs to Docker
RUN ln -sf /dev/stdout /usr/local/nginx/logs/access.log && \
    ln -sf /dev/stderr /usr/local/nginx/logs/error.log

# Create directories
RUN mkdir -p /usr/local/nginx/conf/conf.d \
    /var/www/html/hls \
    /var/www/html/recordings \
    /tmp/hls_raw && \
    chmod -R 777 /var/www/html/hls /var/www/html/recordings /tmp/hls_raw /usr/local/nginx/logs

# Copy Nginx config
COPY nginx.conf /usr/local/nginx/conf/nginx.conf.template

# Copy start/stop scripts
COPY ./scripts/start_transcode.sh /usr/local/bin/start_transcode.sh
RUN chmod +x /usr/local/bin/start_transcode.sh

COPY ./scripts/stop_transcode.sh /usr/local/bin/stop_transcode.sh
RUN chmod +x /usr/local/bin/stop_transcode.sh

COPY ./scripts/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Expose ports
EXPOSE 1935 8080

# Start nginx
CMD ["/usr/local/bin/entrypoint.sh"]
