import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, SectionList} from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import Icon from 'react-native-vector-icons/Ionicons';
const SidebarCategories = (props) => {
    const parent = props.parent;
    let DATA = [];
    parent.state.classes.sort((a, b) => a.label > b.label ? 1 : -1).forEach(cl => {
        let title = cl.label;
        let it = parent.state.categories.filter(c => c.class === cl.value).sort((a, b) => a.name > b.name ? 1 : -1);
        DATA = [...DATA,{title:title,data: [... new Set(it)]}]
    });
    const backHandler = () =>{
        if(parent.state.view==="categories"){
            parent.navigation.navigate('Main');
        }else{
            parent.setState({
                view: "categories",
                sidebarDescription: "Warengruppen",
                sidebar: "categories",
                viewDescription: "",
                activeCat: null,
                activeItem: null,
            })
        }
    }

    const EmptyTable = () =>{
        return(
            <>
            <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, paddingHorizontal: 10, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"}]} >
                <Text style={{fontSize: 13, color: "#999999"}}>keine Warengruppen</Text>
            </View>    
            </>    
        );
    }

    const deleteCategory = (rowData,rowMap) =>{
        const id = rowData.item.id;
        parent.dbDeleteCategory(rowData.item);
        rowMap[id].closeRow();
    }

    const Category = (props)=>{
        const cat = props.cat;
        return(
            <Fragment>
                <View style={{marginBottom:0, paddingTop:3, paddingBottom:3, paddingLeft:10, height:40, width:300, paddingRight:10, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#ffffff", borderBottomColor: "#efefef", borderBottomWidth:0.3}}>
                    <Pressable style={{flex:1, width: "100%",paddingTop:8, paddingBottom:8, borderWidth:0}} onPress={() => parent.setSidebar(cat.name)} onLongPress={() => parent.dbDeleteCategory(cat)}>
                         <View>
                            <Text style={{fontSize:14, color: "#9C28B1"}}>{cat.name}</Text>
                        </View>
                    </Pressable>
                    <Pressable onPress={() => parent.setObject(cat.id,"category")} style={{height:40, justifyContent:"center"}}>
                        <View style={{width:50, marginTop:3, justifyContent: "center", alignItems: "flex-end", borderWidth:0}}>
                            <Icon name="information-circle-outline" size={24} color="rgba(162, 28, 175,1)" />
                        </View>
                    </Pressable>
                </View>
            </Fragment>    
        )
    }

    return (
        <View style={{flex:0,}}>
            <View style={{flex:1, flexDirection:"row", height:50, minHeight:50, maxHeight:50, borderBottomWidth:0.6, borderBottomColor: "#cccccc", justifyContent: "flex-start", alignItems: "center"}}>
                <Pressable onPress={() => backHandler()} style={{flex:0, flexDirection: 'row', height: "100%", alignItems: 'center', width:50}}>
                    <Icon name="ios-chevron-back" size={30} color="rgba(162, 28, 175,1)" />
                </Pressable>
                <View style={{flex:1,justifyContent: "center", marginLeft: 0,}}>
                    <Text style={{textAlign: "center", fontSize:16, color: "#666666", fontWeight: "600"}}>{parent.state.sidebarDescription}</Text>
                </View>
                <Pressable onPress={() => parent.setObject(null,"category")} style={{flex:0, flexDirection: 'row', height: "100%", alignItems: 'center', justifyContent: "flex-end", width:50}}>
                    <Icon name="md-add-sharp" size={30} color="rgba(162, 28, 175,1)" />
                </Pressable>
            </View>
            <SwipeListView
                sections={DATA}
                useSectionList={true}
                keyExtractor={(item, index) => item.id}
                renderItem={({ item }) => <Category cat={item} />}
                renderSectionHeader={({ section: { title } }) => (
                    <View style={{width:"100%", backgroundColor: "#efefef", padding:10,}}>
                        <Text style={{fontSize:14, color:"#666666", fontWeight:"500"}}>{title}</Text>
                    </View>
                )}
                ListFooterComponent={() => (
                    <View style={{width:"100%", height:50,}}>
                        
                    </View>
                )}
                style={{paddingBottom:80,}}
                disableRightSwipe
                renderHiddenItem={ (rowData,rowMap ) => {
                    return (
                        <View style={{flex:1,zIndex:0,width:300, minWidth:300, maxWidth:300, justifyContent: "center", alignItems:"flex-end", flexDirection: "row", alignItems:"center", justifyContent: "flex-end",}}>
                            <Pressable onPress={() => deleteCategory(rowData,rowMap)} style={{flex:1, width: 150, minWidth: 150, maxWidth:150, height:40, backgroundColor: "#EC3D9D",alignItems:"center", justifyContent: "center"}}>
                                <Icon name='trash-sharp' color="#ffffff" size={24} />
                            </Pressable>
                        </View>
                    );
                }}
                leftOpenValue={0}
                rightOpenValue={-160}
                ListEmptyComponent={<EmptyTable />}
                swipeToOpenPercent={30}
            />
        </View>
    )
}

export default SidebarCategories