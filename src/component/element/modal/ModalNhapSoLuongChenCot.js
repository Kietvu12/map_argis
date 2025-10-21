import $ from 'jquery'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import useStateRef from 'react-usestateref'
import { create_UUID, getCountString, isNumber } from '../../base/base'
import { Const_Libs } from '../../const/Const_Libs'
import { changeRootFolder } from '../../reducer_action/BaseMapActionReducer'
import {
  arrayInsert,
  findCotByUUidCot,
  findMidLatLong
} from '../../map/RootFunction'
import { BASE_COT } from '../../const/Const_Obj'
export const enableModalNhapSoLuongChenCot = () => {
  $('.modal-nhap-so-luong-cot').removeClass('d-none').addClass('d-block')
}
export const disabledModalNhapSoLuongChenCot = () => {
  $('.modal-nhap-so-luong-cot').removeClass('d-block').addClass('d-none')
}
export const ModalNhapSoLuongChenCot = () => {
  const dispatch = useDispatch()
  const list_root_folder = useSelector(state => state.baseMap.list_root_folder)
  const state_sua_cot = useSelector(state => state.baseMap.state_sua_cot)
  const [state_sua_cot_ref, set_state_sua_cot_ref, get_state_sua_cot_ref] =
    useStateRef(state_sua_cot)
  const handleSubmit = event => {
    event.preventDefault()
    handleChenCot(
      list_root_folder,
      get_state_sua_cot_ref.current,
      get_state_sua_cot_ref.current.uuid_folder,
      parseInt($('#soLuongChenCot').val()) + 1
    )
    Const_Libs.TOAST.success('Chèn cột thành công.')
    disabledModalNhapSoLuongChenCot()
  }
  const handleChenCot = (
    list_root_folder_local,
    item,
    uuid_folder_local,
    so_luong_chen_cot_local
  ) => {
    /**
     * Xử lý chèn cột
     * @param item - là cái cột mà mình định chèn
     * @param uuid_folder_local - id của folder
     * @author XHieu
     */

    let name = item.name.trim()
    let count = getCountString(name, '').split('').reverse().join('')
    let pos = count.length
    if (isNumber(count)) {
      count = parseInt(count) + 1
    }
    let arr_coor = []
    let index_local = 0
    // lấy ra điểm đầu và điểm cuối để chèn các cột vào giữa
    let check_last_cot = false
    list_root_folder_local.map(item_root => {
      if (item_root.uuid_folder == uuid_folder_local) {
        for (let i = 0; i < item_root.list_group_duong_va_cot.length; i++) {
          let item_duong_cot = item_root.list_group_duong_va_cot[i]
          if (
            item_duong_cot.type == 'cot' &&
            item_duong_cot.uuid_cot == item.uuid_cot
          ) {
            index_local = i

            if (index_local == item_root.list_group_duong_va_cot.length - 1) {
              Const_Libs.TOAST.error(
                'Vị trí cần chèn không hợp lệ. Bạn không thể chèn dưới cột cuối cùng'
              )
              check_last_cot = true
              return
            }
            arr_coor.push({
              longitude: parseFloat(item_duong_cot.coor[0]),
              latitude: parseFloat(item_duong_cot.coor[1])
            })
            arr_coor.push({
              longitude: parseFloat(
                item_root.list_group_duong_va_cot[i + 1].coor[0]
              ),
              latitude: parseFloat(
                item_root.list_group_duong_va_cot[i + 1].coor[1]
              )
            })
            return
          }
        }
        return
      }
    })
    if (check_last_cot) {
      // nếu mà chọn cột cuối để chèn thì ngắt luôn
      // vì không biết được cột kết thúc
      return
    }
    // lấy ra danh sách tọa độ của các cột cần chèn
    let rs_list_cot_chen = findMidLatLong(arr_coor, so_luong_chen_cot_local)
    // lấy ra thông tin cột
    let cot = {
      ...findCotByUUidCot(
        uuid_folder_local,
        list_root_folder_local,
        item.uuid_cot
      ),
      active_cot: true,
      type: 'cot',
      uuid_folder: uuid_folder_local,
      action: false
    }
    // tiến hành chèn số cột vào vị trí index_local
    for (let i = 0; i < list_root_folder_local.length; i++) {
      if (list_root_folder_local[i].uuid_folder == uuid_folder_local) {
        for (let j = 0; j < rs_list_cot_chen.length; j++) {
          // chèn vào vị trí index_local+1
          list_root_folder_local[i].list_group_duong_va_cot = arrayInsert(
            list_root_folder_local[i].list_group_duong_va_cot,
            index_local + 1,
            {
              ...BASE_COT,
              cot: cot.cot,
              src_icon: cot.src_icon,
              coor: [
                rs_list_cot_chen[j].longitude,
                rs_list_cot_chen[j].latitude
              ],
              uuid_cot: create_UUID(),
              name: name.slice(0, name.length - pos) + '' + count,
              active_cot: true,
              type: 'cot',
              uuid_folder: uuid_folder_local,
              action: false
            }
          )
          index_local++
          count++
        }
      }
    }
    // thay đổi số thứ tự các cột phía dưới
    for (let i = 0; i < list_root_folder_local.length; i++) {
      if (list_root_folder_local[i].uuid_folder == uuid_folder_local) {
        for (
          let j = index_local + 1;
          j < list_root_folder_local[i].list_group_duong_va_cot.length;
          j++
        ) {
          if (
            list_root_folder_local[i].list_group_duong_va_cot[j].type ===
            'duong'
          ) {
            continue
          }
          // chèn vào vị trí index_local+1
          let name_tg =
            list_root_folder_local[i].list_group_duong_va_cot[j].name.trim()
          let count_tg = getCountString(name_tg, '')
            .split('')
            .reverse()
            .join('')
          let pos_tg = count_tg.length
          console.log(pos_tg)
          // nếu tận cùng là số mới thay đổi số thứ tự
          if (isNumber(count_tg)) {
            count_tg = parseInt(count_tg) + 1
            list_root_folder_local[i].list_group_duong_va_cot[j].name =
              name_tg.slice(0, name_tg.length - pos_tg) + '' + count
            count++
          }
        }
      }
    }
    dispatch(changeRootFolder([...list_root_folder_local]))

    // enableFormThemCot()
    // disabledFormsuaCot()
    // dispatch(setStateThemCot({ ...cot }))
    $('.active-control').removeClass('active-gray')
    $('.check-delete-cot').prop('checked', false)
    // dispatch(setStateSuaCot({ ...BASE_COT }))
    // dispatch(setActiveControl('chen_cot'))
  }
  useEffect(() => {
    set_state_sua_cot_ref(state_sua_cot)
  }, [state_sua_cot])
  return (
    <div
      className='modal d-none form-rj modal-nhap-so-luong-cot'
      id='exampleModal'
      tabIndex={-1}
      role='dialog'
      aria-labelledby='exampleModalLabel'
      aria-hidden='true'
    >
      <div className='modal-dialog' role='document'>
        <div className='modal-content'>
          {/* Header */}
          <div className='modal-header'>
            <p className='modal-title fs-3 text-dark' id='exampleModalLabel'>
              Nhập số lượng cột
            </p>
            <button
              type='button'
              className='btn btn-icon btn-sm btn-ghost-secondary'
              data-dismiss='modal'
              aria-label='Close'
              onClick={() => disabledModalNhapSoLuongChenCot()}
            >
              <i className='tio-clear tio-lg' aria-hidden='true' />
            </button>
          </div>
          {/* End Header */}
          {/* Body */}
          <div className='modal-body'>
            {/*  Form */}
            <form
              className='js-validate'
              onSubmit={event => {
                handleSubmit(event)
              }}
            >
              {/* Input */}
              <div className='form-group row'>
                <label
                  htmlFor='nameLabel'
                  className='col-sm-3 fs-5 col-form-label input-label'
                >
                  Số lượng cột
                </label>
                <div className='col-sm-9 js-form-message'>
                  <input
                    type='number'
                    title='Số lượng phải > 1'
                    min={1}
                    className='form-control'
                    id='soLuongChenCot'
                    placeholder='Nhập số lượng cột muốn chèn'
                    required
                  />
                </div>
              </div>
              <button type='submit' className='btn btn-primary'>
                Chèn
              </button>
            </form>
            {/* End Form */}
          </div>
          {/* End Body */}
        </div>
      </div>
    </div>
  )
}
