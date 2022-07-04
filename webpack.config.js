const HtmlWebpackPlugin = require("html-webpack-plugin");
const webpack = require('webpack');
const { ModuleFederationPlugin } = webpack.container;
const deps = require('./package.json').dependencies;


module.exports = {
  entry: './src/index.ts',
  resolve: {
    // File getting supported by our application
    extensions: [".js", ".jsx", ".tsx", ".ts"]
  },
  mode: "development",
  devServer: {
    port: 5000,
    open: true,
    historyApiFallback: true
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        loader: "babel-loader",
        options: {
          presets: ["@babel/preset-env", "@babel/preset-react"]
        }
      },
      {
        test: /\.(js|jsx|tsx|ts)$/,
        use: "ts-loader",
        exclude: /node_modules/
      },
      {
        test: /\.scss$/,
        use: ["style-loader", "css-loader","sass-loader",]
      }
    ]
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "root-application-ui",
      filename:
           'remoteEntry.js',
      // remotes: {
      //   CMP: 'CMP@http://localhost:5001/remoteEntry.js',
      //   CBC: 'CBC@http://localhost:5002/remoteEntry.js',
      // },
      shared: {
        ...deps,
        react: { singleton: true, eager: true, requiredVersion: deps.react },
        'react-dom': {
          singleton: true,
          eager: true,
          requiredVersion: deps['react-dom'],
        },
      },
    }),
    new HtmlWebpackPlugin({
      template: "./public/index.html"
    })
  ]
};
