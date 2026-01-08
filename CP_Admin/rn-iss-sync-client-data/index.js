const config = require("../config");
const constant = require("../config/constant");
const { default: axios } = require('axios');
module.exports = async function (context, req) {
   const payload = context.req.body;   
   const instance = axios.create({
      baseURL:config.ISS_API,
      headers:{"Authorization":`Bearer ${config.ISS_TOKEN}`}
   }) 
   if(payload.message == constant.ClientCreationMessage){   
      await instance.post(constant.ISS_CLIENT,payload.data[0])
      .catch((error)=>{
         context.log.error("axios error",error.response.status)
      })
   }
   else{
      await instance.patch(constant.ISS_CLIENT,payload.data[0],)
      .catch((error)=>{
         context.log.error("axios error",error.response.status)
      })
   }
}
