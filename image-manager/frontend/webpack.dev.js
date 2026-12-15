const { merge } = require('webpack-merge');
const common = require('./webpack.common');

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
  output: {
    path: undefined,
    publicPath: '/',
    clean: false,
  },
  devServer: {
    historyApiFallback: true,
    open: true,
    compress: true,
    port: 8081,
    proxy: {
      '/files': 'http://localhost:3000',
      '/download': 'http://localhost:3000',
    },
  },
});
