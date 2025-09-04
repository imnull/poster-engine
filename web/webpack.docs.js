const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, '../docs'),
    filename: 'bundle.js',
    clean: true,
    publicPath: './'
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    alias: {
      '@poster-engine': path.resolve(__dirname, 'src/poster-engine'),
      '@components': path.resolve(__dirname, 'src/components'),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.s[ac]ss$/i,
        use: [
          'style-loader',
          'css-loader',
          'sass-loader',
        ],
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
      filename: 'app.html',
      hash: true,
    }),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, '../docs'),
    },
    compress: true,
    port: 3001,
    open: true,
    hot: true,
  },
};