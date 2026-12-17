const path = require('path');
const ESLintPlugin = require('eslint-webpack-plugin');

module.exports = () => {
    return {
        entry: './src/index.ts',
        mode: 'production',
        target: 'web',
        plugins: [
            new ESLintPlugin({ extensions: ['ts', 'js', 'tsx', 'jsx'] })
        ],
        module: {
            rules: [
                {
                    test: /\.tsx?$/,
                    use: 'ts-loader',
                    exclude: /node_modules/
                },
                {
                    test: /\.(scss|css)$/,
                    exclude: /node_modules/,
                    type: 'asset/source',
                    use: [
                        {
                            loader: 'sass-loader',
                            options: {
                                sassOptions: {
                                    style: 'compressed'
                                }
                            }
                        }
                    ]
                },
                {
                    test: /\.svg$/,
                    exclude: /node_modules/,
                    use: 'svg-url-loader'
                }
            ]
        },
        devServer: {
            port: 3000,
            static: path.join(__dirname, 'public')
        },
        resolve: {
            extensions: ['.tsx', '.ts', '.js', '.scss']
        },
        output: {
            filename: 'index.js',
            path: path.resolve(__dirname, 'lib'),
            libraryTarget: 'umd'
        }
    };
};
