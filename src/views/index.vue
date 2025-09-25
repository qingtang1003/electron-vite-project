<template>
  <div class="page-container login-page">
    <div class="account-login" v-show="loginMethod === 1">
      <div class="change-method" @click="loginMethod = 2"></div>
      <div class="logo"></div>
      <div class="label">密码登录</div>
      <div class="account-password">
        <div class="account input">
          <div class="area-num">+86 <i></i></div>
          <input type="text" placeholder="请输入手机号">
        </div>
        <div class="password input">
          <input type="text" placeholder="请输入密码">
        </div>
        <div class="login" @click="login">登录</div>
        <div class="agree-tip">
          <i></i> 已阅读并同意 <a href="https://www.baidu.com" target="_blank">《用户使用协议》</a> <a
            href="">《隐私政策》</a>
        </div>
      </div>
      <div class="tip">未注册手机验证后即自动注册</div>
    </div>
    <div class="qrcode-login" v-show="loginMethod === 2">
      <div class="back" @click="loginMethod = 1"><i></i>上一步</div>
      <div class="change-method" @click="loginMethod = 1"></div>
      <div class="qrcode"></div>
      <div class="tip">请使用手机默往企业版扫码登录</div>
    </div>
  </div>
</template>


<script setup lang="ts">
import {ref} from 'vue'

const loginMethod = ref(1)

const login = () => {
  // window.ipcRenderer.invoke('open-child-window', 'https://www.baidu.com');

  // 发送打开新窗口请求
  window.ipcRenderer.send('open-new-window', 'main', {
        width: 1030,
        height: 830,
        show: false,
        movable: true,
        resizable: true,
        // frame: false,
        titleBarStyle: 'hidden', // 可选：隐藏标题栏但保留边框
        // transparent: true,
        titleBarOverlay: {
          color: '#ffffff00',
          symbolColor: '#333333',
        },
        route: import.meta.env.MODE === 'production' ? '/main/chat' : '',
        loadURL: import.meta.env.MODE === 'production' ? '' :window.location.origin + '/#/main/chat'
      }
  );


  // 请求关闭当前窗口
  window.ipcRenderer.send('request-close-window');
}


</script>

<style scoped lang="scss">
.login-page {
  width: 100%;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
  -webkit-app-region: drag;
  background: linear-gradient(180.44deg, rgba(0, 211, 148, 0.2) 0.38%, rgba(255, 255, 255, 0) 97.68%);

  .account-login {
    padding-top: 40px;

    .change-method {
      width: 40px;
      height: 40px;
      background-image: url("../assets/images/login/qrcode.svg");
      background-size: 100% 100%;
      position: absolute;
      right: 12px;
      cursor: pointer;
      -webkit-app-region: no-drag;
    }

    .logo {
      width: 80px;
      height: 80px;
      background-image: url("../assets/images/login/logo.svg");
      background-size: 100% 100%;
      margin: 45px auto 38px auto;
    }

    .label {
      text-align: center;
      font-size: 14px;
      font-weight: bold;
    }

    .account-password {
      width: 240px;
      margin: 27px auto;
      -webkit-app-region: no-drag;

      .input {
        width: 100%;
        height: 44px;
        border: 1px solid #DBDBDD;
        box-sizing: border-box;
        border-radius: 6px;
        background: #fff;
        display: flex;
        align-items: center;
        padding: 0 12px;
        margin-bottom: 12px;

        .area-num {
          display: flex;
          align-items: center;
          font-size: 12px;
          font-weight: bold;

          i {
            width: 12px;
            height: 12px;
            background-image: url("../assets/images/login/arrow.svg");
            background-size: 100% 100%;
          }
        }

        input {
          width: 100%;
          height: 100%;
          box-sizing: border-box;
          padding: 0 12px;
          outline: none;
          border: none;
        }
      }

      .password input {
        padding: 0;
      }

      .login {
        width: 100%;
        height: 44px;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #00D394;
        border-radius: 24px;
        cursor: pointer;
      }

      .agree-tip {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        color: #B6B7BA;
        margin-top: 12px;

        i {
          width: 16px;
          height: 16px;
          background-image: url("../assets/images/login/circle.svg");
          background-size: 100% 100%;
          margin-right: 4px;
        }

        a {
          text-decoration: none;
          color: #00D394;
        }
      }

    }

    .tip {
      text-align: center;
      font-size: 10px;
      color: #B6B7BA;
    }
  }

  .qrcode-login {
    .change-method {
      width: 40px;
      height: 40px;
      background-image: url("../assets/images/login/computer.svg");
      background-size: 100% 100%;
      position: absolute;
      right: 12px;
      top: 40px;
      cursor: pointer;
      -webkit-app-region: no-drag;
    }

    .back {
      display: inline-flex;
      align-items: center;
      font-size: 14px;
      position: absolute;
      left: 20px;
      top: 20px;
      cursor: pointer;
      -webkit-app-region: no-drag;

      i {
        width: 22px;
        height: 22px;
        background-image: url("../assets/images/login/back.svg");
        background-size: 100% 100%;
      }
    }

    .qrcode {
      width: 190px;
      height: 190px;
      background: #fff;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
    }

    .tip {
      width: 100%;
      text-align: center;
      font-size: 10px;
      color: #B6B7BA;
      position: absolute;
      left: 50%;
      top: 77%;
      transform: translate(-50%, -50%);
    }
  }
}


</style>
