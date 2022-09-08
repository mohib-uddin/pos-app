import NetInfo from '@react-native-community/netinfo';
import React, { Component, useState, useEffect } from 'react';

class UISync extends Component {
  constructor(props) {
    super(props);
    this.state = {
        sync: null,
    };
  }

  async componentDidMount() {
    const serverURL = "https://kostbar-pos.de";
    const apiConnection = fetch(serverURL).then(response => {
        return response.status;
    });
    (async () => {
        if (!this._unmounted) {
            const netState = await NetInfo.fetch();
            const online =  netState.isConnected;
            const internet = netState.isInternetReachable;
            const type =  netState.type;
            const address = netState.details.ipAddress; 
            const status = await apiConnection;
            //{online: online, internet: internet, type: type, address: address, status: status}
            this.setState({sync: "hello"});
        }
    })();   
  }

  componentWillUnmount() {
    this._unmounted = true;
  }

  render() {
    console.log(this.state.sync);
    return (
        null
    );
  }
}

const myNetSync = async () =>{
    const [iSync, setISync] = useState(null);

    const serverURL = "https://kostbar-pos.de";
    const apiConnection = fetch(serverURL).then(response => {
        return response.status;
    });
    (async () => {
        if (!this._unmounted) {
            const netState = await NetInfo.fetch();
            const online =  netState.isConnected;
            const internet = netState.isInternetReachable;
            const type =  netState.type;
            const address = netState.details.ipAddress; 
            const status = await apiConnection;
            setISync({online: online, internet: internet, type: type, address: address, status: status});
        }
    })();
    console.log(iSync);
    return iSync;
}

export {UISync,myNetSync};

















// export const isOnline = async () => {
//     const state = await NetInfo.fetch();
//     const online =  state.isConnected;
//     const internet = state.isInternetReachable;
//     const type =  state.type;
//     const address = state.details.ipAddress; 
//     const status = await apiConnection;
//     return {online: online, internet: internet, type: type, address: address, status: status};
// }    

// console.log(isOnline());

// const serverURL = "https://kostbar-pos.de";
// const apiConnection = fetch(serverURL).then(response => {
//     return response.status;
// });

// export const hasWifi = () =>{
//     return true;
// }


//export  {hasWifi, isOnline}