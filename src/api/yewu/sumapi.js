import request from '@/utils/request'
import { getToken } from "@/utils/auth";
function buildPagedPostConfig(url, data) {
    const payload = data || {}
    const {
        pageNum,
        pageSize,
        orderByColumn,
        isAsc,
        reasonable,
        ...body
    } = payload
    return {
        url,
        method: 'post',
        params: {
            pageNum,
            pageSize,
            orderByColumn,
            isAsc,
            reasonable
        },
        data: body
    }
}

// 新增藏品详细信息
export function collectionSave(data) {
    return request({
        url: '/collection/detail/save',
        method: 'post',
        data: data
    })
}

// 修改藏品详细信息

export function collectionUpdate(data) {
    return request({
        url: '/collection/detail/update',
        method: 'post',
        data: data
    })
}

// 查询藏品详细信息列表

export function collectionList(data) {
    return request({
        url: '/collection/detail/list',
        method: 'post',
        data: data
    })
}

// 查询藏品列表（分页）
export function collectionQueryList(data) {
    return request(buildPagedPostConfig('/collection/detail/queryCollectionList', data))
}

//获取藏品详细信息详细信息
export function collectionDetail(data) {
    return request({
        url: '/collection/detail/queryDetail',
        method: 'post',
        data: data
    })
}

// 删除藏品详细信息
export function collectionDelete(data) {
    return request({
        url: '/collection/detail/delete',
        method: 'post',
        data: data
    })
}


// 查询藏品详细信息列表

export function inventoryList(data) {
    return request(buildPagedPostConfig('/collection/inventory/list', data))
}

// 新增清单
export function inventorySave(data) {
    return request({
        url: '/collection/inventory/save',
        method: 'post',
        data: data
    })
}

// 修改清单
export function inventoryUpdate(data) {
    return request({
        url: '/collection/inventory/update',
        method: 'post',
        data: data
    })
}

// 查询清单明细
export function inventoryDetail(data) {
    return request({
        url: '/collection/inventory/queryDetail',
        method: 'post',
        headers: {
            repeatSubmit: false
        },
        data: data
    })
}

// 删除清单
export function inventoryDelete(data) {
    return request({
        url: '/collection/inventory/delete',
        method: 'post',
        data: data
    })
}

// 调用申请列表
export function collectionCallList(data) {
    return request(buildPagedPostConfig('/collection/call/list', data))
}

// 当前登录人的调用审批待办列表
export function collectionCallApprovalList(data) {
    return request(buildPagedPostConfig('/collection/call/approvalList', data))
}

// 藏品出入库列表
export function storageMovementList(data) {
    return request(buildPagedPostConfig('/collection/storageMovement/list', data))
}

// 当前登录人的藏品出入库审批待办列表
export function storageMovementApprovalList(data) {
    return request(buildPagedPostConfig('/collection/storageMovement/approvalList', data))
}

// 藏品出入库详情
export function storageMovementDetail(data) {
    return request({
        url: '/collection/storageMovement/queryDetail',
        method: 'post',
        data: data
    })
}

// 新增藏品出入库
export function storageMovementSave(data) {
    return request({
        url: '/collection/storageMovement/save',
        method: 'post',
        data: data
    })
}

// 修改藏品出入库
export function storageMovementUpdate(data) {
    return request({
        url: '/collection/storageMovement/update',
        method: 'post',
        data: data
    })
}

// 提交藏品出入库审批
export function storageMovementSubmit(data) {
    return request({
        url: '/collection/storageMovement/submit',
        method: 'post',
        data: data
    })
}

// 查询藏品出入库审批流程
export function storageMovementProcessFlow(data) {
    return request({
        url: '/collection/storageMovement/processFlow',
        method: 'post',
        data: data
    })
}

// 藏品出入库审批通过
export function storageMovementApprove(data) {
    return request({
        url: '/collection/storageMovement/approve',
        method: 'post',
        data: data
    })
}

// 藏品出入库审批退回
export function storageMovementReject(data) {
    return request({
        url: '/collection/storageMovement/reject',
        method: 'post',
        data: data
    })
}

// 删除藏品出入库
export function storageMovementDelete(data) {
    return request({
        url: '/collection/storageMovement/delete',
        method: 'post',
        data: data
    })
}

// 藏品修复申请列表
export function restorationApplyList(data) {
    return request(buildPagedPostConfig('/collection/restorationApply/list', data))
}

// 当前登录人的藏品修复审批待办列表
export function restorationApplyApprovalList(data) {
    return request(buildPagedPostConfig('/collection/restorationApply/approvalList', data))
}

// 藏品修复申请详情
export function restorationApplyDetail(data) {
    return request({
        url: '/collection/restorationApply/queryDetail',
        method: 'post',
        data: data
    })
}

// 新增藏品修复申请
export function restorationApplySave(data) {
    return request({
        url: '/collection/restorationApply/save',
        method: 'post',
        data: data
    })
}

// 修改藏品修复申请
export function restorationApplyUpdate(data) {
    return request({
        url: '/collection/restorationApply/update',
        method: 'post',
        data: data
    })
}

// 提交藏品修复审批
export function restorationApplySubmit(data) {
    return request({
        url: '/collection/restorationApply/submit',
        method: 'post',
        data: data
    })
}

// 查询藏品修复审批流程
export function restorationApplyProcessFlow(data) {
    return request({
        url: '/collection/restorationApply/processFlow',
        method: 'post',
        data: data
    })
}

// 藏品修复审批通过
export function restorationApplyApprove(data) {
    return request({
        url: '/collection/restorationApply/approve',
        method: 'post',
        data: data
    })
}

// 藏品修复审批退回
export function restorationApplyReject(data) {
    return request({
        url: '/collection/restorationApply/reject',
        method: 'post',
        data: data
    })
}

// 删除藏品修复申请
export function restorationApplyDelete(data) {
    return request({
        url: '/collection/restorationApply/delete',
        method: 'post',
        data: data
    })
}

// 删除藏品修复申请图片
export function restorationApplyDeleteImage(data) {
    return request({
        url: '/collection/restorationApply/deleteImage',
        method: 'post',
        data: data
    })
}

// 附件列表
export function collectionFileList(data) {
    return request({
        url: '/collection/file/list',
        method: 'post',
        data: data
    })
}

// 未绑定附件列表
export function collectionFileListUnbound(data) {
    return request({
        url: '/collection/file/listUnbound',
        method: 'post',
        data: data
    })
}

// 上传附件
export function collectionFileUpload(data) {
    return request({
        url: '/collection/file/upload',
        method: 'post',
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        data: data
    })
}

// 绑定附件
export function collectionFileBind(data) {
    return request({
        url: '/collection/file/bind',
        method: 'post',
        data: data
    })
}

// 调用申请详情
export function collectionCallDetail(data) {
    return request({
        url: '/collection/call/queryDetail',
        method: 'post',
        data: data
    })
}

// 保存调用申请草稿
export function collectionCallSave(data) {
    return request({
        url: '/collection/call/save',
        method: 'post',
        data: data
    })
}

// 更新调用申请草稿
export function collectionCallUpdate(data) {
    return request({
        url: '/collection/call/update',
        method: 'post',
        data: data
    })
}

// 提交调用审批
export function collectionCallSubmit(data) {
    return request({
        url: '/collection/call/submit',
        method: 'post',
        data: data
    })
}

// 查询调用审批流程
export function collectionCallProcessFlow(data) {
    return request({
        url: '/collection/call/processFlow',
        method: 'post',
        data: data
    })
}

// 调用审批通过
export function collectionCallApprove(data) {
    return request({
        url: '/collection/call/approve',
        method: 'post',
        data: data
    })
}

// 调用审批退回
export function collectionCallReject(data) {
    return request({
        url: '/collection/call/reject',
        method: 'post',
        data: data
    })
}

// 删除调用申请
export function collectionCallDelete(data) {
    return request({
        url: '/collection/call/delete',
        method: 'post',
        data: data
    })
}

// 调用申请可选用户列表
export function collectionUserList(data) {
    return request(buildPagedPostConfig('/collection/call/userList', data))
}

// 调用申请可选用户列表
export function collectionCallUserList(data) {
    return collectionUserList(data)
}

// 高清图像调用申请列表
export function imageCallList(data) {
    return request(buildPagedPostConfig('/collection/imageCall/list', data))
}

// 当前登录人的高清图像调用审批待办列表
export function imageCallApprovalList(data) {
    return request(buildPagedPostConfig('/collection/imageCall/approvalList', data))
}

// 高清图像调用申请详情
export function imageCallDetail(data) {
    return request({
        url: '/collection/imageCall/queryDetail',
        method: 'post',
        data: data
    })
}

// 保存高清图像调用申请
export function imageCallSave(data) {
    return request({
        url: '/collection/imageCall/save',
        method: 'post',
        data: data
    })
}

// 更新高清图像调用申请
export function imageCallUpdate(data) {
    return request({
        url: '/collection/imageCall/update',
        method: 'post',
        data: data
    })
}

// 提交高清图像调用审批
export function imageCallSubmit(data) {
    return request({
        url: '/collection/imageCall/submit',
        method: 'post',
        data: data
    })
}

// 查询高清图像调用审批流程
export function imageCallProcessFlow(data) {
    return request({
        url: '/collection/imageCall/processFlow',
        method: 'post',
        data: data
    })
}

// 高清图像调用审批通过
export function imageCallApprove(data) {
    return request({
        url: '/collection/imageCall/approve',
        method: 'post',
        data: data
    })
}

// 高清图像调用审批退回
export function imageCallReject(data) {
    return request({
        url: '/collection/imageCall/reject',
        method: 'post',
        data: data
    })
}

// 删除高清图像调用申请
export function imageCallDelete(data) {
    return request({
        url: '/collection/imageCall/delete',
        method: 'post',
        data: data
    })
}

// 征集项目申请列表
export function acquisitionProjectList(data) {
    return request(buildPagedPostConfig('/collection/acquisitionProject/list', data))
}

// 当前登录人的征集项目审批待办列表
export function acquisitionProjectApprovalList(data) {
    return request(buildPagedPostConfig('/collection/acquisitionProject/approvalList', data))
}

// 征集项目申请详情
export function acquisitionProjectDetail(data) {
    return request({
        url: '/collection/acquisitionProject/queryDetail',
        method: 'post',
        data: data
    })
}

// 保存征集项目申请
export function acquisitionProjectSave(data) {
    return request({
        url: '/collection/acquisitionProject/save',
        method: 'post',
        data: data
    })
}

// 更新征集项目申请
export function acquisitionProjectUpdate(data) {
    return request({
        url: '/collection/acquisitionProject/update',
        method: 'post',
        data: data
    })
}

// 提交征集项目审批
export function acquisitionProjectSubmit(data) {
    return request({
        url: '/collection/acquisitionProject/submit',
        method: 'post',
        data: data
    })
}

// 查询征集项目审批流程
export function acquisitionProjectProcessFlow(data) {
    return request({
        url: '/collection/acquisitionProject/processFlow',
        method: 'post',
        data: data
    })
}

// 征集项目审批通过
export function acquisitionProjectApprove(data) {
    return request({
        url: '/collection/acquisitionProject/approve',
        method: 'post',
        data: data
    })
}

// 征集项目审批退回
export function acquisitionProjectReject(data) {
    return request({
        url: '/collection/acquisitionProject/reject',
        method: 'post',
        data: data
    })
}

// 删除征集项目申请
export function acquisitionProjectDelete(data) {
    return request({
        url: '/collection/acquisitionProject/delete',
        method: 'post',
        data: data
    })
}

// 储藏柜查询列表
export function storageCabinetList(data) {
    return request(buildPagedPostConfig('/collection/storageCabinet/list', data))
}

// 储藏柜详情
export function storageCabinetDetail(data) {
    return request({
        url: '/collection/storageCabinet/queryDetail',
        method: 'post',
        data: data
    })
}

// 储藏柜新增
export function storageCabinetSave(data) {
    return request({
        url: '/collection/storageCabinet/save',
        method: 'post',
        data: data
    })
}

// 储藏柜修改
export function storageCabinetUpdate(data) {
    return request({
        url: '/collection/storageCabinet/update',
        method: 'post',
        data: data
    })
}

// 储藏柜删除
export function storageCabinetDelete(data) {
    return request({
        url: '/collection/storageCabinet/delete',
        method: 'post',
        data: data
    })
}

// 库房查询列表
export function warehouseList(data) {
    return request(buildPagedPostConfig('/collection/warehouse/list', data))
}

// 库房详情
export function warehouseDetail(data) {
    return request({
        url: '/collection/warehouse/queryDetail',
        method: 'post',
        data: data
    })
}

// 库房藏品分页
export function warehouseCollectionPage(data) {
    return request(buildPagedPostConfig('/collection/warehouse/queryCollectionPage', data))
}

// 库房新增
export function warehouseSave(data) {
    return request({
        url: '/collection/warehouse/save',
        method: 'post',
        data: data
    })
}

// 库房修改
export function warehouseUpdate(data) {
    return request({
        url: '/collection/warehouse/update',
        method: 'post',
        data: data
    })
}

// 库房删除
export function warehouseDelete(data) {
    return request({
        url: '/collection/warehouse/delete',
        method: 'post',
        data: data
    })
}

// 展厅查询列表
export function exhibitionHallList(data) {
    return request({
        url: '/collection/exhibitionHall/list',
        method: 'post',
        data: data
    })
}

// 展厅详情
export function exhibitionHallDetail(data) {
    return request({
        url: '/collection/exhibitionHall/queryDetail',
        method: 'post',
        data: data
    })
}

// 展厅新增
export function exhibitionHallSave(data) {
    return request({
        url: '/collection/exhibitionHall/save',
        method: 'post',
        data: data
    })
}

// 展厅修改
export function exhibitionHallUpdate(data) {
    return request({
        url: '/collection/exhibitionHall/update',
        method: 'post',
        data: data
    })
}

// 展厅删除
export function exhibitionHallDelete(data) {
    return request({
        url: '/collection/exhibitionHall/delete',
        method: 'post',
        data: data
    })
}

// 展览查询列表
export function exhibitionInfoList(data) {
    return request({
        url: '/collection/exhibitionInfo/list',
        method: 'post',
        data: data
    })
}

// 展览详情
export function exhibitionInfoDetail(data) {
    return request({
        url: '/collection/exhibitionInfo/queryDetail',
        method: 'post',
        headers: {
            repeatSubmit: false
        },
        data: data
    })
}

// 展览新增
export function exhibitionInfoSave(data) {
    return request({
        url: '/collection/exhibitionInfo/save',
        method: 'post',
        data: data
    })
}

// 展览修改
export function exhibitionInfoUpdate(data) {
    return request({
        url: '/collection/exhibitionInfo/update',
        method: 'post',
        data: data
    })
}

// 展览删除
export function exhibitionInfoDelete(data) {
    return request({
        url: '/collection/exhibitionInfo/delete',
        method: 'post',
        data: data
    })
}

// 展柜查询列表
export function exhibitionCabinetList(data) {
    return request({
        url: '/collection/exhibitionCabinet/list',
        method: 'post',
        data: data
    })
}

// 展柜详情
export function exhibitionCabinetDetail(data) {
    return request({
        url: '/collection/exhibitionCabinet/queryDetail',
        method: 'post',
        data: data
    })
}

// 展柜新增
export function exhibitionCabinetSave(data) {
    return request({
        url: '/collection/exhibitionCabinet/save',
        method: 'post',
        data: data
    })
}

// 展柜修改
export function exhibitionCabinetUpdate(data) {
    return request({
        url: '/collection/exhibitionCabinet/update',
        method: 'post',
        data: data
    })
}

// 展柜删除
export function exhibitionCabinetDelete(data) {
    return request({
        url: '/collection/exhibitionCabinet/delete',
        method: 'post',
        data: data
    })
}

// 人员出入库申请列表
export function personAccessList(data) {
    return request({
        url: '/collection/personAccess/list',
        method: 'post',
        data: data
    })
}

// 当前登录人的人员出入库审批待办列表
export function personAccessApprovalList(data) {
    return request(buildPagedPostConfig('/collection/personAccess/approvalList', data))
}

// 人员出入库申请详情
export function personAccessDetail(data) {
    return request({
        url: '/collection/personAccess/queryDetail',
        method: 'post',
        data: data
    })
}

// 人员出入库申请新增
export function personAccessSave(data) {
    return request({
        url: '/collection/personAccess/save',
        method: 'post',
        data: data
    })
}

// 人员出入库申请修改
export function personAccessUpdate(data) {
    return request({
        url: '/collection/personAccess/update',
        method: 'post',
        data: data
    })
}

// 人员出入库申请审批
export function personAccessApprove(data) {
    return request({
        url: '/collection/personAccess/approve',
        method: 'post',
        data: data
    })
}

// 提交人员出入库审批
export function personAccessSubmit(data) {
    return request({
        url: '/collection/personAccess/submit',
        method: 'post',
        data: data
    })
}

// 查询人员出入库审批流程
export function personAccessProcessFlow(data) {
    return request({
        url: '/collection/personAccess/processFlow',
        method: 'post',
        data: data
    })
}

// 人员出入库申请退回
export function personAccessReject(data) {
    return request({
        url: '/collection/personAccess/reject',
        method: 'post',
        data: data
    })
}

// 人员出入库附件保存
export function personAccessSaveAttachments(data) {
    return request({
        url: '/collection/personAccess/saveAttachments',
        method: 'post',
        data: data
    })
}

// 人员出入库申请删除
export function personAccessDelete(data) {
    return request({
        url: '/collection/personAccess/delete',
        method: 'post',
        data: data
    })
}


// 上传文件
export function uploadBookFile(data) {
    return request({
        url: '/collection/file/upload',
        method: 'post',
        data: data,
        headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': "Bearer " + getToken(),
        }
    })
}

// 棰勮闄勪欢
export function collectionFilePreview(id) {
    return request({
        url: `/collection/file/preview/file/${id}`,
        method: 'get',
        responseType: 'blob'
    })
}

// 鍒犻櫎闄勪欢
export function collectionFileDelete(data) {
    return request({
        url: '/collection/file/delete',
        method: 'post',
        data: data
    })
}
